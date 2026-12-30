import {inflateRawSync} from 'node:zlib'
// Read only three named XML entries, never extract files to disk.
export function sheetXML(buf,name){
 if(buf.length>12e6)throw Error('Large workbook')
 const end=buf.lastIndexOf(Buffer.from('504b0506','hex'))
 if(end<0)throw Error('Missing zip directory')
 let i=buf.readUInt32LE(end+16)
 for(let n=buf.readUInt16LE(end+10);n>0;n--){
 if(buf.readUInt32LE(i)!==0x02014b50)throw Error('Invalid zip directory')
 const len=buf.readUInt16LE(i+28)
 if(buf.toString('utf8',i+46,i+46+len)===name){
 const pos=buf.readUInt32LE(i+42),offset=pos+30+buf.readUInt16LE(pos+26)+buf.readUInt16LE(pos+28)
 const bytes=buf.subarray(offset,offset+buf.readUInt32LE(i+20))
 return (buf.readUInt16LE(i+10)===8?inflateRawSync(bytes,{maxOutputLength:24e6}):bytes).toString()
 }
 i+=46+len+buf.readUInt16LE(i+30)+buf.readUInt16LE(i+32)
 }
 throw Error('Unsupported workbook layout')
}
export function parseSheet(buf,index){
 const strings=[...sheetXML(buf,'xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m=>m[1].replace(/<[^>]+>/g,'').trim())
 const table={}
 for(const [,col,row,attr,v] of sheetXML(buf,'xl/worksheets/sheet'+index+'.xml').matchAll(/<c r="([A-Z]+)(\d+)"([^>]*?)(?<!\/)>(?:(?!<\/c>)[\s\S])*?<v>([^<]*)<\/v>/g)){
 (table[row]??={})[col]=attr.includes('t="s"')?strings[+v]:+v
 }
 return table
}
