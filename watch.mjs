import {spawnSync} from 'node:child_process'
process.chdir(import.meta.dirname)
function refresh(){
 const r=spawnSync(process.execPath,['update.mjs','--interval'],{stdio:'inherit'})
 console.log(r.status===0?'快照已生成，请刷新本地看板。':'本轮异常，请检查网络或文件。','30 分钟后重试，关闭窗口即可停止。')
 setTimeout(refresh,1800000)
}
refresh()
