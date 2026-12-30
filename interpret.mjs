// A signal describes an observed change. Its business consequences are conditional.
export const lenses={
 funding:['银行资金','隔夜资金价格上行','隔夜资金价格下行','操作利率未变','银行间资金 → 银行负债成本 → 浮息融资','资金价格下降有助缓解短期融资压力，利率上升对滚动融资者不利。','操作量不等于净投放。到期量和资金需求可以抵消投放。','查同期限到期量和银行实际报价，暂不按公告调整利息预算。'],
 loan:['贷款定价','长期贷款参考价上调','长期贷款参考价下调','长期报价未变','LPR → 合同基准与加点 → 重定价后利息','报价下降可能利于浮息借款人，银行息差还取决于负债成本。','固定利率、尚未重定价或合同加点变化都可能切断传导。','核对重定价日。100 万元本金不变时每变动 10 基点，年息约差 1,000 元。'],
 factory:['制造与订单','景气读数回升','景气读数回落','景气读数持平','新订单 → 产能利用 → 上游采购与库存','订单增加可能带动设备和原料供应商，库存已高的企业仍需控制采购。','若产量上升而销售、回款走弱，不能把增产视为需求改善。','核对在手订单、退货率和库存周转，再决定是否扩产。'],
 prices:['居民物价','同比读数上行','同比读数下行','同比读数持平','消费篮子价格 → 实际购买力 → 非必需消费','工资不变时涨价压缩预算，零售商能否受益取决于成本和销量。','基数变化会影响同比，涨幅下降并不意味着价格水平下降。','对照自己的高频开支和企业同款商品销量。'],
 job:['中国就业','失业率上行','失业率下行','失业率持平','岗位与工时 → 家庭现金流 → 消费和服务','若工时和就业同步走弱，可选消费和招聘服务可能先承压。','单月失业率不能证明普遍裁员，需看劳动参与和行业结构。','检查本行业招聘与到手收入，测试三个月收入减少的情形。'],
 usjobs:['美国就业','非农岗位增加','非农岗位减少','非农岗位持平','新增岗位 → 工薪收入 → 美国消费与进口','就业放缓可能影响零售与出口订单，利率预期可能同时改变。','岗位数并非人数，初值可能修订，失业率来自另一项调查。','用出口订单和回款验证，关注下月修订。'],
 usprice:['美国通胀','同比读数上行','同比读数下行','同比读数持平','居民价格 → 通胀预期 → 融资与估值','通胀持续上行会挤压家庭预算，高杠杆行业更敏感。','价格同比有基数效应，货币政策还取决于就业。','同时核对核心物价与政策声明。'],
 fed:['美元利率','联邦基金目标上限提高','联邦基金目标上限降低','目标上限未变','联储决定 → 短端美元资金 → 企业续贷与折现率','利率上行时浮息债务人承压，现金利息可能提高。利率下行时方向相反。','会议纪要和官员讲话不等于新决定。银行可能调整信用加点。','查生效日和实际美元续贷报价，分别测算上下 25 个基点。'],
 rates:['长期融资','十年美债收益率上行','十年美债收益率下行','十年美债收益率持平','长期利率 → 新债发行成本 → 长久期资产价格','固定息长债对收益率上行较敏感；收益率下行可减轻部分新发债融资压力。','信用利差扩大可能抵消基准利率下行。','拆看实际利率与通胀补偿，核对贷款是否跟随该期限。'],
 fx:['外币收付','美元相对人民币走强','美元相对人民币走弱','换算汇率基本持平','欧央行交叉汇率 → 结汇与购汇 → 毛利','美元走强时净付款企业承压，净收款企业折算收入可能增加。走弱时相反。','参考价不等于银行成交价，套保与自然对冲会改变影响。','按月列出净美元付款，再乘汇率变化。'],
 fuel:['原油与运输','油价走高','油价走低','油价持平','原油 → 炼化与燃料 → 航运、航空与物流 → 商品到岸价','上行有利于部分采油商，可能挤压运输利润。下行时采购方有机会降本。','若库存充足、已锁价或有燃油附加费，成本传导会减弱。','先查运费附加条款和库存天数，按每桶实际采购价重算。'],
 gas:['天然气与电力','气价走高','气价走低','气价持平','天然气 → 发电与化肥 → 工业用能、种植成本','气价走高可能利于产气商，化工和玻璃企业承压；下行时相反。','各地管道、库存及长期合同不同，海外价格不代表国内采购价。','核实地区和计价合同，按用量测算边际成本。'],
 metal:['铜与设备','铜价上涨','铜价回落','铜价持平','铜矿 → 冶炼与线缆 → 电网、汽车与设备制造','铜价上行可增加矿商收入，也可能抬升线缆和设备商材料成本；回落时相反。','若订单可转嫁成本或已套保，利润变化会缩小。试验、规划不等于采购订单。','核对中标量、单件耗铜和订单调价条款。'],
 gold:['黄金','黄金月均价上涨','黄金月均价回落','黄金月均价持平','利率与汇率 → 黄金美元报价 → 本币采购与首饰零售','金价上涨时存货价值可能提高，零售商补货更贵。回落时需注意库存减值。','月均价与零售现价不同，品牌溢价、汇率和工费会改变方向。','分开记录金属价值与加工费，避免把月均价当日内信号。']
}
const specs={funding:['repoON',1,'repo'],loan:['5Y',1,'1Y'],factory:['PMI',1,'CNind'],prices:['CPI',1,'CNjob'],job:['CNjob',1,'CNhour'],usjobs:['PAYEMS',1,'UNRATE'],usprice:['CPIAUCNS',1,'CPILFESL'],fed:['DFEDTARU',20,'DFF'],rates:['DGS10',20,'DFII10'],fx:['USDCNY',5,'ECBCNY'],fuel:['WB_CRUDE_OIL_BRENT',1,'WB_CRUDE_OIL_WTI'],gas:['WB_NATURAL_GAS_US',1,'WB_NATURAL_GAS_EUROPE'],metal:['WB_COPPER',1,'WB_ALUMINUM'],gold:['WB_GOLD',1,'WB_PLATINUM']}
export function measure(x,n){
 if(!x||x.stale||x.fallback||x.p.length<=n)return null
 const [start,b]=x.p.at(-1-n),[end,v]=x.p.at(-1)
 if(x.f==='月'&&(Date.parse(end)-Date.parse(start))>32*n*864e5)return null
 if(x.f==='日'&&(Date.parse(end)-Date.parse(start))>(n*2+7)*864e5)return null
 const delta=+(v-b).toFixed(5)
 return {start,end,b,v,delta,dir:Math.sign(delta),n}
}
export function analyze(series){
 return Object.entries(specs).map(([id,[key,n,secondary]])=>{
 const [topic,up,down,flat,chain,impact,stop,act]=lenses[id]
 const m=measure(series[key],n),other=measure(series[secondary],n)
 let verdict=m?(m.dir>0?up:m.dir<0?down:flat):'暂缓判断'
 if(id==='factory'&&m)verdict+=m.v<50?'，仍在 50 以下':m.v>50?'，位于 50 以上':'，位于分界线'
 if(['prices','usprice'].includes(id)&&m)verdict+=m.v>0?'，物价高于去年同期':m.v<0?'，物价低于去年同期':'，与去年同期持平'
 if(id==='usjobs'&&m&&other&&m.dir*other.dir>0)verdict+='，与失业率给出的信号分化'
 if(id==='funding'&&m&&other)verdict+=other.dir>0?'，中标量增加':other.dir<0?'，中标量减少':'，中标量持平'
 return {id,topic,verdict,key,secondary,m,other,chain,impact,stop,act}
 })
}
export function classify({title:t,src}){
 if(/黑客|诈骗|网络攻击|cyberattack|武装|军演|收购要约/i.test(t))return
 if(/逆回购|公开市场业务交易公告/.test(t))return 'funding'
 if(/贷款市场报价|LPR/i.test(t))return 'loan'
 if(/^(EU|European).*natural gas/i.test(t))return
 if(/天然气|natural gas|\bLNG\b/i.test(t))return 'gas'
 if(/原油|柴油|油价|石油|\boil\b|crude|diesel|gasoline|petroleum/i.test(t))return 'fuel'
 if(/黄金价格|金价|\bgold\b/i.test(t))return 'gold'
 if(/电网|电缆|铜价|铜矿|铜材|海上风电|copper/i.test(t))return 'metal'
 if(/汇率|人民币兑|美元兑|购汇|结汇/.test(t))return 'fx'
 if(/FOMC statement|Federal Open Market Committee.*decision|联储.*利率/i.test(t))return 'fed'
 if(/美债|treasury yield/i.test(t))return 'rates'
 const us=/^美国|^美联储/.test(src)||/美国/.test(t)
 if(/就业|失业率|非农|employment|nonfarm/i.test(t)&&!/欧洲|日本|韩国|英国/.test(t))return us?'usjobs':'job'
 if(/居民消费价格|CPI|consumer price index/i.test(t)&&!/欧洲|日本|韩国|英国/.test(t))return us?'usprice':'prices'
 if(/采购经理指数|工业增加值|制造业PMI|月份.*经济运行/.test(t)&&!us)return 'factory'
}
export function connect(events,insights,now){
 return events.map(x=>{
 const match=insights.find(z=>z.id===classify(x)),t=x.t.slice(0,10)
 let relation='未识别传导条件'
 if(x.cached||(+now-Date.parse(x.t))>45*864e5)relation='历史线索'
 else if(match){
 const m=match.m
 relation=!m?'缺少可用观测':m.end.slice(0,7)===t.slice(0,7)&&m.end.endsWith('-01')?'同月背景':m.end<t?'数据早于报道':m.end===t?'同日背景':m.start<t?'窗口横跨报道':'报道后的观测'
 }
 return {...x,topic:match?.id||null,relation}
 })
}
