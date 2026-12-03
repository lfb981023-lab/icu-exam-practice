// Terminology is applied at display time. Source quotations and stored answers remain verbatim.
// Keep case-sensitive entries: e.g. PaO2 (arterial) and PAO2 (alveolar) are distinct.
const vocabulary = new Map();
function addGroup(table) {
  for (const row of table.trim().split('\n')) {
    const [aliases, fullName] = row.split('|');
    for (const alias of aliases.split(' ')) {
      if (!fullName || vocabulary.has(alias)) throw Error('Invalid abbreviation: ' + alias);
      vocabulary.set(alias, fullName);
    }
  }
}

addGroup(`
ICU|重症监护病房
NICU|新生儿重症监护病房
PICU|儿科重症监护病房
CICU|心脏重症监护病房
CCU|冠心病监护病房
EMSS|急诊医疗服务体系
EMS|急救医疗服务
BLS|基础生命支持
ALS|高级生命支持
ACLS|高级心血管生命支持
CPR|心肺复苏
ECPR|体外心肺复苏
ECC|心血管急救
ROSC|自主循环恢复
PCAS|心搏骤停后综合征
SCA|突发心搏骤停
CPA|心肺骤停
AED|自动体外除颤器
C-A-B|胸外按压、开放气道、人工呼吸
A-B-C|开放气道、人工呼吸、胸外按压
CPC|脑功能分级
HIE|缺氧缺血性脑病
IO|骨髓腔内通路
ECMO|体外膜肺氧合
ECLS|体外生命支持
VA-ECMO|静脉至动脉体外膜肺氧合
VV-ECMO|静脉至静脉体外膜肺氧合
AV-ECMO|动脉至静脉体外膜肺氧合
VV|静脉引流、静脉回输
VA|静脉引流、动脉回输
ECCO2R|体外二氧化碳清除
PECLA|无泵体外肺辅助
IABP|主动脉内球囊反搏
LVAD|左心室辅助装置
VAD|心室辅助装置
LCOS|低心排血量综合征
HR|心率
BP Bp|血压
SBP SBp|收缩压
DBP|舒张压
MAP|平均动脉压
CVP|中心静脉压
RAP Pra|右心房压
mPAP MPAP|平均肺动脉压
PAP Ppa|肺动脉压
PAWP PCWP PWP|肺动脉楔压
LVEDP|左心室舒张末压
LV|左心室
RV|右心室
SV|每搏量
SVI|每搏量指数
SVV|每搏量变异度
SVVPPV|每搏量变异度与脉压变异度
SVR|体循环血管阻力
SVRI|体循环血管阻力指数
PVR|肺血管阻力
PVPI|肺血管通透性指数
EF|射血分数
LVEF|左心室射血分数
BMI|体重指数
BSA|体表面积
IVC|下腔静脉
PLR PLRT|被动抬腿试验
VTI|血流速度时间积分
PiCCO PICCO|脉搏轮廓心排血量监测
PCCO|脉搏轮廓心排血量
EVLW|血管外肺水
EVLWI|血管外肺水指数
GEDV|全心舒张末期容积
ITBV|胸腔内血容量
ITTV|胸腔内热容积
PBV|肺血容量
NIBP|无创血压
TTE|经胸超声心动图
TEE|经食管超声心动图
PICC|经外周静脉置入中心静脉导管
CVC|中心静脉导管
ECG EKG|心电图
VF|心室颤动
AF|心房颤动
SVT|室上性心动过速
AVNRT|房室结折返性心动过速
AVRT|房室折返性心动过速
W-P-W WPW|预激综合征
VT/VF|室性心动过速或心室颤动
VVI|心室起搏、心室感知、抑制型起搏模式
VOO|心室起搏、无感知、无感知反应的异步模式
QRS|心室除极波群
QS|全部向下的心室除极波群
ST-T|心电图ST段和T波，反映心室复极
ST|心电图上心室除极结束至T波起点的线段
QT Q-T|心电图上从心室开始除极至复极结束的间期
QTc|校正的QT间期
PR P-R|心电图上从心房开始除极至心室开始除极的间期
R-R|心电图上相邻两次R波之间的间期
P-P|心电图上相邻两次P波之间的间期
R-on-T RonT|室性期前收缩的R波落在前一心搏的T波上
P波|心房除极波
Q波|心室除极波群中首个正向波之前的负向波
R波|心室除极波群中的正向波
S波|心室除极波群中R波之后的负向波
T波|心室复极波
U波|心电图上紧随T波的小波
aVR|加压右上肢单极导联
aVL|加压左上肢单极导联
aVF|加压左下肢单极导联
V1 V2 V3 V4 V5 V6|心电图胸前导联
V7 V8 V9|心电图左后胸壁导联
V3R V4R|心电图右侧胸前导联
RV1 RV5|相应胸导联的R波振幅
SV1 SV5|相应胸导联的S波振幅
S1|第一心音
P2|第二心音的肺动脉瓣成分
AMI|急性心肌梗死
MI|心肌梗死
STEMI|ST段抬高型心肌梗死
NSTEMI|非ST段抬高型心肌梗死
PCI|经皮冠状动脉介入治疗
PTCA|经皮冠状动脉腔内成形术
CABG|冠状动脉旁路移植术
CK-MB|肌酸激酶心肌型同工酶
LVOTO|左心室流出道梗阻
CHF|充血性心力衰竭
TCM|应激性心肌病
WMAs|室壁运动异常
PAH|肺动脉高压
IPAH|特发性肺动脉高压
FPAH|家族性肺动脉高压
CTEPH|慢性血栓栓塞性肺高压
DVT|深静脉血栓形成
PTE|肺血栓栓塞症
VTE|静脉血栓栓塞症
CTPA|CT肺动脉造影
CTA|计算机断层血管成像
CT|计算机断层成像
MRI|磁共振成像
DSA|数字减影血管造影
DO2|氧输送量
VO2|耗氧量
CaO2|动脉血氧含量
PaO2|动脉血氧分压
PaCO2 PaCo2|动脉血二氧化碳分压
PAO2|肺泡氧分压
PO2|氧分压
PCO2|二氧化碳分压
SaO2|动脉血氧饱和度
SpO2 SPO2|脉搏血氧饱和度
ScvO2|中心静脉血氧饱和度
SvO2|混合静脉血氧饱和度
SjvO2|颈静脉球部血氧饱和度
EtCO2 ETCO2 PETCO2|呼气末二氧化碳分压
FiO2 FIO2|吸入氧浓度
OI|氧合指数
OSI|氧饱和度指数
P/F|动脉血氧分压与吸入氧浓度之比
S/F|脉搏血氧饱和度与吸入氧浓度之比
ARDS|急性呼吸窘迫综合征
ARDSnet|急性呼吸窘迫综合征临床试验网络
COPD|慢性阻塞性肺疾病
AECOPD|慢性阻塞性肺疾病急性加重
NPPV|无创正压通气
NIV|无创通气
IPPV|间歇正压通气或有创正压通气（按教材语境区分）
PPHN|新生儿持续性肺动脉高压
MAS|胎粪吸入综合征
Paw|气道压
Ppeak|气道峰压
Pplat|气道平台压
PEEP|呼气末正压
PEEPi auto-PEEP|内源性呼气末正压
Pinf|压力－容积曲线低位转折点压力
PCV|压力控制通气
VCV|容量控制通气
SIMV|同步间歇指令通气
PSV|压力支持通气
VSV|容量支持通气
APRV|气道压力释放通气
PRVC|压力调节容量控制通气
BIPAP|双相气道正压通气
BiPAP|双水平气道正压通气
CPAP|持续气道正压通气
IPAP|吸气相气道正压
EPAP|呼气相气道正压
PAV|比例辅助通气
VAPS|容量保证压力支持通气
ASV|适应性支持通气
APV|适应性压力通气
HFV|高频通气
HFJV|高频喷射通气
DPH|动态肺过度充气
SBT|自主呼吸试验
RSBI|浅快呼吸指数
PEF|呼气峰流速
FEV1|第一秒用力呼气容积
FVC|用力肺活量
MEFV|最大呼气流量－容积曲线
Cst|静态顺应性
Cdyn|动态顺应性
Raw|气道阻力
Ti|吸气时间
VD Vd|无效腔量
P-V|压力－容积
PIC窗 PICwindow|肺部感染控制窗
VAP|呼吸机相关性肺炎
HAP|医院获得性肺炎
CAP|社区获得性肺炎
SCAP|重症社区获得性肺炎
PSB|保护性标本毛刷
BAL|支气管肺泡灌洗
ETA|气管内吸引物
CFU|菌落形成单位
ICP|颅内压
CPP|脑灌注压
CBF|脑血流量
CVR|脑血管阻力
TCD|经颅多普勒超声
GCS|格拉斯哥昏迷评分
SAH|蛛网膜下腔出血
aSAH|动脉瘤性蛛网膜下腔出血
EDH|硬膜外血肿
SDH|硬膜下血肿
IVH|脑室内出血
CSF|脑脊液
EVD|脑室外引流
TIA|短暂性脑缺血发作
MCA|大脑中动脉
DCI|迟发性脑缺血
SE|癫痫持续状态
SIADH|抗利尿激素分泌不当综合征
ADH|抗利尿激素
DI|尿崩症
CSWS|脑性盐耗综合征
GABA|γ-氨基丁酸
NMDA|N-甲基-D-天冬氨酸
AKI|急性肾损伤
KDIGO|改善全球肾脏病预后组织
RIFLE|肾损伤的危险、损伤、衰竭、丧失及终末期肾病分级
RRT|肾脏替代治疗
CRRT|连续性肾脏替代治疗
SCr PCr|血肌酐
UCr|尿肌酐
Cr|肌酐
BUN|血尿素氮
SUN|血清尿素氮
GFR|肾小球滤过率
eGFR|估算肾小球滤过率
CCr|肌酐清除率
FENa|钠排泄分数
FEu|尿素排泄分数
IHD|间歇性血液透析
CVVH|连续性静脉－静脉血液滤过
CVVHD|连续性静脉－静脉血液透析
CVVHDF|连续性静脉－静脉血液透析滤过
SCUF|缓慢连续性超滤
HVHF|高容量血液滤过
HDF|血液透析滤过
AEIOU|透析指征助记，指酸中毒、电解质紊乱、中毒、容量超负荷和尿毒症
HIT|肝素诱导的血小板减少症
ACT|活化凝血时间
APTT|活化部分凝血活酶时间
PT|凝血酶原时间
INR|国际标准化比值
FIB Fg|纤维蛋白原
DIC|弥散性血管内凝血
Hb|血红蛋白
Hct|血细胞比容
ABO|ABO血型系统，按红细胞表面A、B抗原分类
Rh|恒河猴血型系统
IgA|免疫球蛋白A
EN|肠内营养
PN|肠外营养
TPN|全肠外营养
PEG|经皮内镜下胃造口术
PEJ|经皮内镜下空肠造口术
EAA|必需氨基酸
NEAA|非必需氨基酸
NPC|非蛋白热量
LBM|去脂体重
FI|喂养不耐受
GRV|胃残余量
AGI|急性胃肠损伤
IAP|腹内压
IAH|腹内高压
APP|腹腔灌注压
DAO|二胺氧化酶
ERCP|内镜逆行胰胆管造影
EST|内镜下十二指肠乳头括约肌切开术
EIS|内镜下注射硬化治疗
EVL|内镜下静脉曲张套扎术
GIB|消化道出血
UGIB|上消化道出血
LGIB|下消化道出血
Hp|幽门螺杆菌
SAP|重症急性胰腺炎
ACST|急性梗阻性化脓性胆管炎
MODS|多器官功能障碍综合征
MOF|多器官功能衰竭
SIRS|全身炎症反应综合征
SOFA|序贯器官衰竭评估
qSOFA quickSOFA|快速序贯器官衰竭评估
Sepsis-3|第三版脓毒症及脓毒性休克国际共识定义
PAMP PAMPs|病原体相关分子模式
DAMP DAMPs|损伤相关分子模式
HMGB1|高迁移率族蛋白B1
PRRs|模式识别受体
TNF|肿瘤坏死因子
CRP|C反应蛋白
PCT|降钙素原
PK|药代动力学
MIC|最低抑菌浓度
fT>MIC|游离药物浓度超过最低抑菌浓度的时间
TDM|治疗药物监测
CDI|艰难梭菌感染
IFI|侵袭性真菌感染
SSI|手术部位感染
HSV|单纯疱疹病毒
HIV|人类免疫缺陷病毒
DNA|脱氧核糖核酸
PCR|聚合酶链式反应
ELISA|酶联免疫吸附测定
MDI|定量吸入器
SABA|短效β₂受体激动剂
ICS|吸入性糖皮质激素
ACE|血管紧张素转换酶
ACEI|血管紧张素转换酶抑制剂
ARB|血管紧张素Ⅱ受体阻滞剂
CCB CCBs|钙通道阻滞剂
NSAID NSAIDs|非甾体抗炎药
PPI|质子泵抑制剂
H2RA|组胺H₂受体拮抗剂
H2|组胺H₂受体
H1|组胺H₁受体
PDE-5|磷酸二酯酶5
ET-1|内皮素1
TXA2|血栓素A₂
5-HT|5-羟色胺
cAMP|环磷酸腺苷
cGMP|环磷酸鸟苷
DKA|糖尿病酮症酸中毒
TSH|促甲状腺激素
T3|三碘甲状腺原氨酸
T4|甲状腺素
ATP|三磷酸腺苷
NAC|N-乙酰半胱氨酸
ChE|胆碱酯酶
ACh Ach|乙酰胆碱
COHb|碳氧血红蛋白
NO|一氧化氮
CO2|二氧化碳
O2|氧气
H2O|水
HCO3 HCO3-|碳酸氢根
NaHCO3|碳酸氢钠
pH|酸碱度
AHA|美国心脏协会
WHO|世界卫生组织
CDC|疾病预防控制中心
NIOSH|美国国家职业安全卫生研究所
ATS|美国胸科学会
ATSDR|美国有毒物质与疾病登记署
EAU|欧洲泌尿外科学会
ADA|美国糖尿病协会
NIH|美国国立卫生研究院
ODS|膳食补充剂办公室
IPCS|国际化学品安全规划署
MESA|多种族动脉粥样硬化研究
ESPEN|欧洲临床营养与代谢学会
GINA|全球哮喘防治创议组织
AANS|美国神经外科医师协会
ASAIO|美国人工内脏器官学会
PMID|PubMed文献标识号
NHS|英国国民医疗服务体系
MSD|默沙东
MONA|吗啡、吸氧、硝酸甘油、阿司匹林的传统助记
POM|脉搏血氧仪
OCR|光学字符识别
PDF|便携式文档格式
`);

addGroup(`
mL ml|毫升
kg KG|千克
mg|毫克
μg µg mcg|微克
mmol|毫摩尔
mol|摩尔
mmHg mmhg MMHG|毫米汞柱
cmH2O cmH20|厘米水柱
mmH2O|毫米水柱
kPa KPa kpa KPA Kpa|千帕
kcal|千卡
mm|毫米
cm|厘米
m2|平方米
mV|毫伏
mA|毫安
dL dl|分升
mOsm|毫渗摩尔
min mins|分钟
ms|毫秒
Fr|法制导管外径规格
d|天
h|小时
s|秒
g|克
J|焦耳
U|单位
L l|升
K+ K⁺|钾离子
Na+ Na⁺|钠离子
Cl- Cl⁻|氯离子
Ca2+ Ca²⁺|钙离子
H+ H⁺|氢离子
Cl|氯
Na|钠
Ca|钙
K|钾
CO|一氧化碳或心输出量（按语境区分）
CI|心指数
VT Vt|潮气量或室性心动过速（按语境区分）
PE|血浆置换、肺栓塞、肺性脑病或胰性脑病（按语境区分）
ACS|急性冠状动脉综合征或腹腔间隔室综合征（按语境区分）
PD|腹膜透析或药效动力学（按语境区分）
CMV|控制通气或巨细胞病毒（按语境区分）
RR|呼吸频率或心电图相邻R波间期（按语境区分）
PP|脉压或心电图相邻P波间期（按语境区分）
PPV|脉压变异度或正压通气（按语境区分）
HP|血液灌流或显微镜高倍视野（按语境区分）
AV|房室或动脉至静脉通路（按语境区分）
PS|压力支持或肺表面活性物质（按语境区分）
PH|肺高压
ASA|美国麻醉医师协会或乙酰水杨酸（按语境区分）
MR|磁共振成像或二尖瓣反流（按语境区分）
APC|氩离子凝固术
PIC|肺部感染控制
ITP|胸腔内压或免疫性血小板减少症（按语境区分）
TTP|血栓性血小板减少性紫癜
GS|葡萄糖溶液
VDC|电压依赖性钙通道
ROC通道|受体操纵性钙通道
SIAD|抗利尿作用不适当综合征
WE|韦尼克脑病
VHE|丙戊酸相关高氨血症性脑病
PPCs|术后肺部并发症
PDE5|磷酸二酯酶5
DCVUS|双功彩色血管超声检查
CVS|脑血管痉挛
HRA|组胺H₂受体拮抗剂
MCS|微意识状态
LIS|闭锁综合征
SEH|室管膜下出血
PVH|脑室周围出血
ICEH|小脑内出血
SHR|近期出血征象
BT|气囊压迫止血
PF|动脉血氧分压与吸入氧浓度之比
SF|脉搏血氧饱和度与吸入氧浓度之比
P450|细胞色素P450酶系
HCS|肝素涂层表面
PMMA|聚甲基丙烯酸甲酯
PAPs|肺动脉收缩压
Esens|呼气触发灵敏度
M3G|吗啡-3-葡萄糖醛酸苷
M6G|吗啡-6-葡萄糖醛酸苷
PDE|磷酸二酯酶
3H疗法|升高血压、扩充血容量及血液稀释疗法
IC类|ⅠC类抗心律失常药
PAM|碘解磷定
GOLD|慢性阻塞性肺疾病全球倡议
vitB1 VitB1|维生素B₁（硫胺素）
VitB2|维生素B₂（核黄素）
VitB6|维生素B₆（吡哆素等）
VitB12|维生素B₁₂（钴胺素）
VITD3|维生素D₃（胆钙化醇）
`);

// A short, explicit context outranks the rest of the question, which may contain distractors.
const senses = {
  IPPV: [
    [/invasive positive pressure|有创正压|有创与无创|NPPV|AECOPD|人工气道|第46章/i, '有创正压通气'],
    [/间歇正压|间歇性正压|intermittent positive pressure/i, '间歇正压通气'],
  ],
  Paw: [[/平均气道压|氧合指数|氧饱和度指数|氧合.*OI|OI[=＝]/, '平均气道压']],
  ST: [[/生长抑素|奥曲肽|somatostatin|octreotide/i, '生长抑素']],
  AP: [
    [/跨膜压|泵后压|氧合器出口/, '跨膜压（此处指氧合器进出口压差，通常写作ΔP）'],
    [/右心导管|肺高压|PVR|血流动力学/, '体循环动脉压'],
  ],

  CO: [
    [/一氧化碳|煤气|CO中毒|碳氧血红蛋白|COHb|脱离暴露|高压氧|与血红蛋白.*结合/, '一氧化碳'],
    [/心排|心输出|血流动力|氧输送|体外生命支持|ECCO2R|肺高压|肺动脉压|血管反应|循环支持|热稀释|高动力|前负荷|后负荷|灌注|PiCCO|心指[数标]|每搏|SV[×*]HR|\bCI\b|\bEF\b|\bPVR\b/, '心输出量'],
  ],
  VT: [
    [/无脉|室速|室颤|室性心动过速|除颤|可电击|\bVF\b|宽QRS/, '室性心动过速'],
    [/潮气|通气|呼吸|吸气|呼气|PEEP|SBT|mL|ml|气道压|VT[0-9]|F\/VT/i, '潮气量'],
  ],
  ACS: [
    [/腹[腔压内]|胃肠|腹间隔|胰腺|需减压|IAP|IAH/, '腹腔间隔室综合征'],
    [/冠[状脉]|胸痛|心绞痛|心肌|心脏|肌钙蛋白|心梗|ST段|STEMI/, '急性冠状动脉综合征'],
  ],
  PE: [
    [/血浆置换|血液净化|去液|滤过|肌无力|RRT|BUN|TTP/, '血浆置换'],
    [/胰性脑病|重症急性胰腺炎|胰腺炎期间|pancreaticencephalopathy/i, '胰性脑病'],
    [/肺性脑病|慢性胸肺|pulmonaryencephalopathy/i, '肺性脑病'],
    [/肺栓塞|静脉血栓|肺血栓|肢深静脉|CTPA|PTE|DVT/, '肺栓塞'],
  ],
  PD: [
    [/PK|药效|药代|抗菌|抗生素|抑菌|药动/, '药效动力学'],
    [/透析|肾[脏衰病]|CRRT|IHD|腹膜/, '腹膜透析'],
  ],
  CMV: [
    [/感染|病毒|移植|病原|免疫抑制|Cytomegalovirus/i, '巨细胞病毒'],
    [/通气|呼吸机|肌松|自主呼吸|撤机|PSV|SBT/, '控制通气（持续指令通气）'],
  ],
  RR: [
    [/RR间期|R波|P波|PP|文氏|室速|房室|心律|心电图|QRS|心搏/, '相邻两次R波之间的间期'],
    [/呼[吸气]|气道|通气|SBT|次.{0,2}分|RR[>≥<0-9]/, '呼吸频率'],
  ],
  PP: [
    [/PP间期|心房|心电图|室速|房室|RR|P波/, '相邻两次P波之间的间期'],
    [/脉压|血压|收缩压/, '脉压'],
  ],
  PPV: [
    [/脉压|每搏|变异|反应性|SVV|热稀释/, '脉压变异度'],
    [/正压通气|新生儿复苏|气囊通气/, '正压通气'],
  ],
  HP: [
    [/满视野|白细胞|红细胞|高倍视野|\/HP/, '显微镜高倍视野'],
    [/血液净化|灌流|吸附|毒物|血液透析/, '血液灌流'],
  ],
  AV: [
    [/房室|传导阻滞|结折返|AV结|心电图/, '房室'],
    [/无泵|动静脉|回路|插管|静脉|体外|ECMO|ECCO2R|\bVV\b|\bVA\b/, '动脉引流、静脉回输'],
  ],
  PS: [
    [/肺表面活性|表面活性物质|胎粪/, '肺表面活性物质'],
    [/压力支持|通气|呼吸机|气道|呼吸暂停|呼气切换/, '压力支持'],
  ],
  ASA: [
    [/分级|评分|麻醉|围术期/, '美国麻醉医师协会（此处指其体格状况分级）'],
    [/阿司匹林|血小板药|乙酰水杨酸/, '乙酰水杨酸（阿司匹林）'],
  ],
  MR: [
    [/造影|成像|影像|磁共振|CT|DSA|超声不确定/, '磁共振成像'],
    [/二尖瓣返流|二尖瓣反流|二尖瓣关闭不全/, '二尖瓣反流'],
  ],
  ITP: [
    [/胸腔|通气|气道压|Paw|PAWP|吸气|跨壁/, '胸腔内压'],
    [/免疫|抗体|血小板|紫癜/, '免疫性血小板减少症'],
  ],
};
// These display variants are frequent in the original papers and OCR. Match compatible typography,
// without correcting the source, inferring a missing subscript, or folding medically meaningful case.
function normalized(text) {
  return text.replace(/[０-９Ａ-Ｚａ-ｚ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[₀-₉]/g, ch => String(ch.charCodeAt(0) - 0x2080))
    .replace(/²/g, '2').replace(/⁵/g, '5').replace(/[＋⁺]/g, '+').replace(/⁻/g, '-')
    .replace(/＞/g, '>').replace(/＜/g, '<')
    .replace(/[‐‑‒–—－]/g, '-').replace(/／/g, '/');
}

addGroup(`
APACHE-II|急性生理与慢性健康状况评分Ⅱ
ABG|动脉血气分析
PEA|无脉性电活动
AChE|乙酰胆碱酯酶
HFNC|经鼻高流量氧疗
μmol µmol|微摩尔
μmol/L µmol/L|微摩尔每升
μg/kg µg/kg|微克每千克
ng|纳克
RASS|里士满躁动－镇静评分
Xa|活化的凝血因子Ⅹ
APACHE|急性生理与慢性健康状况评分
APACHEⅡ|急性生理与慢性健康状况评分Ⅱ
CPOT|重症监护疼痛观察工具
PaO2/FiO2|动脉血氧分压与吸入氧浓度之比（氧合比值）
SpO2/FiO2|脉搏血氧饱和度与吸入氧浓度之比
D-二聚体|交联纤维蛋白的特异性降解产物
A1型题|单句型最佳选择题
A2型题|病例摘要型最佳选择题
A3型题|病例组型最佳选择题
A4型题|病例串型最佳选择题
GCS评分|格拉斯哥昏迷评分
E+V+M|格拉斯哥昏迷评分的睁眼、语言及运动反应三项之和
E、V、M|格拉斯哥昏迷评分的睁眼、语言及运动反应
M受体|毒蕈碱型乙酰胆碱受体
N受体|烟碱型乙酰胆碱受体
3H|升高血压、扩充血容量及血液稀释的传统疗法
PPN|部分肠外营养（本教材营养支持章节用法）
CHD|先天性心脏病
V/Q|通气与血流之比
AVPU|清醒、对声音有反应、对疼痛有反应、无反应的意识分级
ABC|开放气道、人工呼吸、胸外按压的传统复苏顺序
CAB|胸外按压、开放气道、人工呼吸的复苏顺序
AMPA|α-氨基-3-羟基-5-甲基-4-异噁唑丙酸
ROC|受体操纵性钙通道
RCT|随机对照试验
T1W|磁共振T1加权成像
T2W|磁共振T2加权成像
AC A/C|辅助控制通气
PPC|术后肺部并发症
ICUAW ICU-AW|重症监护病房获得性衰弱
A-aDO2|肺泡－动脉血氧分压差
BE|碱剩余
ORS|口服补液盐
dyn|达因
cm5|厘米的五次方
mmol/L|毫摩尔每升
mL/kg ml/kg|毫升每千克
mL/min ml/min|毫升每分
L/min|升每分
mg/dL mg/dl|毫克每分升
mS|毫秒（原题计时语境）
B1|维生素B₁（硫胺素）
B2|维生素B₂（核黄素）
B6|维生素B₆（吡哆素等）
B12|维生素B₁₂（钴胺素）
Ca2|钙离子
`);

// These terms also occur in the original three banks, including their textbook excerpts.
addGroup(`
f/VT F/VT|呼吸频率与潮气量之比（浅快呼吸指数）
IV/IO IV/I0|静脉或骨髓腔内给药
APAP|对乙酰氨基酚
VCF|腔静脉滤器（本题指下腔静脉滤器）
mICP|平均颅内压
mSAP|平均体循环动脉压
mSVP|颅内平均静脉压
dP/dt dp/dt|压力随时间的变化率
OT|奥曲肽
OR|比值比
IVOIRE|重症监护高容量血液滤过研究
NIHARDSnet|美国国立卫生研究院急性呼吸窘迫综合征临床试验网络
L-AP4|L-2-氨基-4-膦酰丁酸
MK-801|地卓西平（谷氨酸受体拮抗剂）
Dobu|多巴酚丁胺
AP|动脉压
SVmin|最小每搏量
q波|心室除极波群中首个正向波之前的小负向波
Avl|加压左上肢单极导联（规范写作aVL）
a波|心房收缩产生的压力波
c波|心室收缩早期三尖瓣向右房膨出产生的压力波
v波|三尖瓣关闭期间静脉回流使右房充盈产生的压力波
x下降|右房舒张和三尖瓣环下移引起的压力下降
y下降|三尖瓣开放后右房向右室快速排空引起的压力下降
a、c、v波|中心静脉压曲线的心房收缩波、三尖瓣膨出波和右心房充盈波
°C|摄氏度
HmmHg MMMHG|毫米汞柱（原题单位拼写有误）
RV3-RV5|右胸第三至第五导联（规范写作V3R至V5R）
FEN|钠排泄分数（规范写作FENa）
Vr|潮气量（规范写作VT）
PaO PaOz|动脉血氧分压（规范写作PaO₂）
PaCO PaCOz|动脉血二氧化碳分压（规范写作PaCO₂）
FiO FiOz|吸入氧浓度（规范写作FiO₂）
SaO SaOz|动脉血氧饱和度（规范写作SaO₂）
SjvO|颈静脉球部血氧饱和度（规范写作SjvO₂）
ScvO|中心静脉血氧饱和度（规范写作ScvO₂）
SvOz|混合静脉血氧饱和度（规范写作SvO₂）
SpO SPO SpOz|脉搏血氧饱和度（规范写作SpO₂）
CaO|动脉血氧含量（规范写作CaO₂）
CvOz|混合静脉血氧含量（规范写作CvO₂）
COz|二氧化碳（规范写作CO₂）
HCO|碳酸氢根（规范写作HCO₃⁻）
NaHCO|碳酸氢钠（规范写作NaHCO₃）
ECCO,R ECCO，R|体外二氧化碳清除（规范写作ECCO₂R）
A-aDO|肺泡－动脉血氧分压差（规范写作A-aDO₂）
cmH,0 cmH，0 cmH,O cmH，O cmHz0|厘米水柱（规范写作cmH₂O）
mmH,0 mmH，0|毫米水柱（规范写作mmH₂O）
mmHlg mmHig|毫米汞柱（规范写作mmHg）
m0sm|毫渗摩尔（规范写作mOsm）
TIW|磁共振T1加权成像（规范写作T1W）
GVVHDF|连续性静脉－静脉血液透析滤过（规范写作CVVHDF）
mg/dI|毫克每分升（规范写作mg/dL）
wmol/L|微摩尔每升（规范写作μmol/L）
pmol/L|皮摩尔每升
B2受体|β₂肾上腺素能受体（原文将β写作B）
KDICO|疑指改善全球肾脏病预后组织（KDIGO）
CETPH|疑指慢性血栓栓塞性肺高压（CTEPH）
PCO|二氧化碳分压（规范写作PCO₂）
PO|氧分压（规范写作PO₂）
TcPO|经皮氧分压（规范写作TcPO₂）
TPCO|疑指经皮二氧化碳分压（TcPCO₂）
etPCOz|呼气末二氧化碳分压（规范写作EtCO₂）
`);
// Question papers use both standard clinical notation and a few explicit source spellings.
addGroup(`
WBC|白细胞计数
P|脉搏频率
T|体温
N|中性粒细胞百分比
AB型|AB血型（红细胞表面同时有A、B抗原）
RBC|红细胞计数
PLT|血小板计数
RBBB|右束支传导阻滞
IRBBB iRBBB|不完全性右束支传导阻滞
NRBBB|原卷写作NRBBB，在肺栓塞心电图语境中疑指不完全性右束支传导阻滞（IRBBB）
LBBB|左束支传导阻滞
cTnI CTnI CTnl|心肌肌钙蛋白I
cTnT CTnT|心肌肌钙蛋白T
cTnI/T|心肌肌钙蛋白I和T
BNP|B型利钠肽（脑钠肽）
NT-proBNP|N末端B型利钠肽原
PTH|甲状旁腺激素
ACTH|促肾上腺皮质激素
GH|生长激素
ADP|二磷酸腺苷
FT3|游离三碘甲状腺原氨酸
PTU|丙硫氧嘧啶
hCG HCG|人绒毛膜促性腺激素
β-hCG β-HCG B-hCG|人绒毛膜促性腺激素β亚单位
ALT GPT|丙氨酸氨基转移酶
AST GOT|天门冬氨酸氨基转移酶
LDH|乳酸脱氢酶
LDL|低密度脂蛋白
FDP|纤维蛋白（原）降解产物
D-Dimer D-dimer|D-二聚体
NSE|神经元特异性烯醇化酶
CEA|癌胚抗原
A/G|血清白蛋白与球蛋白的比值
BCAA|支链氨基酸
pHi|胃肠黏膜内酸碱度
RFI|肾衰竭指数
CRF|慢性肾衰竭
VD/VT|生理无效腔量与潮气量之比
SSS|病态窦房结综合征
PSVT|阵发性室上性心动过速
UA/NSTEMI|不稳定型心绞痛或非ST段抬高型心肌梗死
rt-PA rtPA|重组组织型纤溶酶原激活剂
ICG|吲哚菁绿
BSP|磺溴酞钠
KUBX线 KUB|肾、输尿管和膀胱X线平片
Swan-Gans Swan-Ganz Swan-Gans导管 Swan-Ganz导管|漂浮肺动脉导管
PLS|长程生命支持
ABBCS|气道、呼吸、大出血、循环和神志的快速评估法
AMPLE|过敏史、用药史、既往病史及妊娠情况、末次进食、受伤经过的问诊口诀
VIPCO|保持通气、输液、维护心泵功能、控制出血、手术处理的创伤救治程序
CRASHPLAN CRASH-PLAN|按心脏、呼吸、腹部、脊柱、头颅、骨盆、四肢、动脉、神经顺序进行的创伤检查
3Ls|重度哮喘使用糖皮质激素的传统口诀，指用药不宜太晚、剂量不宜太低、疗程不宜太长
AHA/ASA AHA/AsA|美国心脏协会与美国卒中协会
SⅠQⅢTⅢ S1Q3T3|Ⅰ导联出现S波，Ⅲ导联出现Q波及T波倒置
TU融合|心电图T波与U波融合
pCO2|二氧化碳分压
SO2|血氧饱和度
HbCO|碳氧血红蛋白
Mg2+|镁离子
NH3|氨
NH4+|铵离子
Pa02|动脉血氧分压（规范写作PaO₂）
PaC02|动脉血二氧化碳分压（规范写作PaCO₂）
Sa02|动脉血氧饱和度（规范写作SaO₂）
AvF|加压左下肢单极导联（规范写作aVF）
5-HT3 5-HT3受体|5-羟色胺3型受体
VitD|维生素D
VD3 VitD3|维生素D₃（胆钙化醇）
VitB|B族维生素
血RT|血常规检查
Meta分析|荟萃分析
g/L g/l|克每升
ng/ml ng/mL|纳克每毫升
pg/ml pg/mL|皮克每毫升
ng/L|纳克每升
mg/L|毫克每升
g/kg|克每千克
mg/kg mg/Kg|毫克每千克
ml/h mL/h|毫升每小时
mg/min|毫克每分钟
mOsm/L|毫渗摩尔每升
mEq/L|毫当量每升
mm3|立方毫米
U/L|单位每升
umol/L|微摩尔每升
nm|纳米
AB|实际碳酸氢根浓度
SB|标准碳酸氢根浓度
BB|缓冲碱
PTA|根据语境可指凝血酶原活动度或经皮腔内血管成形术
AAA|芳香族氨基酸或腹主动脉瘤（按语境区分）
DHF|舒张性心力衰竭或登革出血热（按语境区分）
`);
vocabulary.set('Crash Plan', vocabulary.get('CRASHPLAN'));
vocabulary.set('CRASH PLAN', vocabulary.get('CRASHPLAN'));
vocabulary.set('PaC0 2', '动脉血二氧化碳分压（规范写作PaCO₂）');

// This spacing occurs in the original respiratory failure paper, within a single identifier.
vocabulary.set('S aO2', '动脉血氧饱和度（规范写作SaO₂）');

const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const keys = [...vocabulary.keys()].sort((a, b) => b.length - a.length);
// T37℃ is a temperature, while T3 and T4 in thyroid questions are hormone names.
const temperaturePattern = 'T(?=\\s*\\d{2}(?:\\.\\d+)?\\s*(?:℃|°C))';
const expression = temperaturePattern + '|' + keys.map(escapePattern).join('|');
const termPattern = new RegExp('https?://[^\\s\\u3000-\\u9fff，。；）)]+|' + expression, 'g');
const oneLetterUnits = new Set(['d', 'h', 's', 'g', 'J', 'U', 'L', 'l']);

function meaning(key, local, context, left, right) {
  if (key === 'Vt') return '潮气量';
  if (key === 'PE' && /内源性\s*$/.test(left) && /PEEP/.test(local + context)) return '';
  if (key === 'pmol/L' && /肌酐|0\.3mg\/dl/i.test(local + context)) return '皮摩尔每升，此处肌酐阈值的正确单位是微摩尔每升（μmol/L）';
  if (key === 'PO' && !/氧分压|血气|PCO/.test(local)) return '';
  if (key === 'P' && !/^\s*\d{2,3}\s*次\s*\/(?:分|min)/i.test(right)) return '';
  if (key === 'N' && !(/^\s*\d+(?:\.\d+)?\s*[%％]/.test(right) && /白细胞|血常规|WBC|血细胞/.test(local + context))) return '';
  if (key === 'T' && !/^\s*\d{2}(?:\.\d+)?\s*(?:℃|°C)/.test(right)) return '';
  if (key === 'AB' || key === 'SB' || key === 'BB') {
    if (/选[择项]?|参考答案|答案/.test(left.slice(-3))) return '';
    if (key === 'AB' && (/^型/.test(right) || /血型|母婴|溶血病/.test(local + context))) return 'AB血型，红细胞表面同时有A和B抗原';
    if (!/酸碱|酸中毒|碱中毒|血气|碳酸氢|缓冲碱|滴定|AB[和<>]SB|AB[降低升]+|SB[降低升]+/.test(local + context)) return '';
  }
  if (key === 'PTA' && /血钙|甲状旁腺/.test(local + context)) return '本题疑指甲状旁腺激素（PTH），原选项拼写存疑';
  if (key === 'AAA') {
    if (/氨基酸|BCAA|肝病/.test(local + context)) return '芳香族氨基酸';
    if (/主动脉瘤|腹痛伴搏动性肿块/.test(local + context)) return '腹主动脉瘤';
    return '';
  }
  if (key === 'DHF') {
    if (/登革|骨痛热/.test(local + context)) return '登革出血热';
    if (/急性DHF|心力衰竭|心衰|舒张功能|BNP|西地兰/.test(local + context)) return '舒张性心力衰竭';
  }
  const compactKey = key.replace(/-/g, '');
  if (/^[A-E]{2,}$/.test(compactKey)) {
    const namesOptions = /(?:答案|参考|应选|可选|选项|拟选|选择|答|选)\s*[为是：:（(、，,]*\s*$/.test(left);
    if (namesOptions) return '';
    if (['ABC', 'CAB', 'A-B-C', 'C-A-B'].includes(key) &&
        !/复苏|按压|通气|气道|骤停|生命支持|抢救|心肺|CPR|BLS/.test(local + context)) return '';
  }
  if (key === 'CI' && /^[-−]/.test(right) && /离子|内流|外流|细胞内/.test(local)) return '疑指氯离子（规范写作Cl⁻）';
  if (key === 'TTP' && /正压通气使TTP|TTP\d*下降.*跨壁压/.test(local)) return '疑指胸腔内压（ITP）';
  if (key === 'CO' && /^[,，.]/.test(right) && (
    /^[,，.]\s*(?:潴留|排除|排出|吸入过多|分压|清除|的清除|产生|生成量|压力梯度|纠正高碳酸)/.test(right) ||
    /呼吸系统排出$/.test(left) || /ECCO[,，]R主要目的是清除$/.test(left) || /代谢产物堆积/.test(right)
  )) return '此处疑指二氧化碳（CO₂）';
  if (key === 'CI' && /置信区间|可信区间|95%/.test(local) && /置信|区间/.test(local + context)) return '置信区间';
  if (key === 'B2' && /β|激动剂/.test(left.slice(-8) + right.slice(0,8))) return '';
  if (/^B(1|2|6|12)$/.test(key) && !/维生素|缺乏|营养|烟酸|硫胺|吡哆|核黄|钴胺|摄取|中毒性惊厥/.test(local + context)) return '';
  if ((key === 'AC' || key === 'A/C') && !/辅助|通气|呼吸机|后备频率/.test(local + context)) return '';
  if (key === 'ROC' && !/VDC|通道|Ca|兴奋性氨基酸/.test(local + context)) return '';
  if (key === 'GS' && /^生理盐水/.test(right)) return '通常指葡萄糖溶液，原题与“生理盐水”连写，用语存疑';
  if (key === 'PH' && (/^[\s=<＞<>≤≥]*[0-9]/.test(right) || /酸碱|酸中毒|碱中毒/.test(local))) return '酸碱度（通常写作pH）';
  if (key === 'GS' && /^酸钙/.test(right)) return '原题疑指葡萄糖酸钙，须结合原文核对';
  if (key === 'PAO2' && /动脉血|呼吸衰竭|PaCO2/.test(local + context) && !/肺泡氧分压/.test(local)) return '按规范指肺泡氧分压，本题若指动脉血氧分压应写作PaO₂';
  if (key === 'H2' && /^O/.test(right)) return '';
  if (key === 'P-V' && /再循环率/.test(local + context)) return '';
  if (key === 'K' && !/钾|电解质|钠|Na|细胞内|外流|低血|高血|维生素/.test(local + context)) return '';
  if (key === 'K' && /维生素\s*$/.test(left)) return ''; // A vitamin name, not potassium.
  if (oneLetterUnits.has(key) && !(/[0-9/／～~×·•⋅]\s*$/.test(left) || /^\s*[/／·•]/.test(right))) return '';
  if ((key === 'Na' || key === 'Ca' || key === 'Cl') && /[a-zA-Z]$/.test(left)) return '';
  for (const region of [local, context]) {
    for (const [pattern, fullName] of senses[key] || []) {
      if (pattern.test(region)) return fullName;
    }
  }
  return vocabulary.get(key);
}

function ranges(text, context) {
  if (typeof text !== 'string' || !text) return [];
  const plain = normalized(text);
  const hint = normalized(typeof context === 'string' ? context : '');
  const result = [];
  for (const m of plain.matchAll(termPattern)) {
    const key = m[0];
    if (key.startsWith('http')) continue;
    const start = m.index, end = start + key.length;
    const left = plain.slice(Math.max(0, start - 45), start);
    const right = plain.slice(end, end + 45);
    // Upper- and lower-case identifiers may be adjacent to numeric values, but never part
    // of another Latin word. Keep the displayed string's original offsets.
    if (/[A-Za-z]$/.test(left) || /^[A-Za-z]/.test(right)) continue;
    // A formula written as a ratio can include neighbouring terms with either slash.
    const local = left + key + right;
    const fullName = meaning(key, local, hint, left, right);
    if (fullName) result.push({term: text.slice(start, end), fullName, start, end});
  }
  return result;
}

/** Return a list of plain text names suitable for displaying beside a source quotation. */
export function abbreviationEntries(text, context = '') {
  const unique = new Map();
  for (const {term, fullName} of ranges(text, context)) {
    const id = normalized(term) + '\t' + fullName;
    if (!unique.has(id)) unique.set(id, {term, fullName});
  }
  return [...unique.values()];
}

// In source material an abbreviation is often immediately preceded by its expanded name and
// an English long form. Leave those intact, as well as the common alternate Chinese renderings.
const equivalentNames = {
  ECMO: ['体外膜肺氧合技术', '体外膜氧合'],
  IPPV: ['有创正压机械通气', '间歇性正压通气'],
  VA: ['静脉至动脉', '静脉－动脉', '静脉-动脉'],
  VV: ['静脉至静脉', '静脉－静脉', '静脉-静脉'],
  'VA-ECMO': ['静脉-动脉体外膜肺氧合', '静脉－动脉体外膜肺氧合', '静脉至动脉模式'],
  'VV-ECMO': ['静脉-静脉体外膜肺氧合', '静脉－静脉体外膜肺氧合', '静脉至静脉模式'],
  IABP: ['主动脉内球囊反搏术', '主动脉球囊反搏', '主动脉球囊反搏术'],
  GCS: ['格拉斯哥昏迷量表', '格拉斯哥昏迷评分量表'],
  RASS: ['里士满躁动镇静评分', '里士满躁动-镇静量表', 'Richmond躁动-镇静评分'],
  PEEP: ['呼气末正压通气', '呼气末正压力'],
  PICC: ['经外周置入中心静脉导管', '经外周静脉穿刺置入中心静脉导管'],
  SBT: ['自主呼吸测试'],
  ICP: ['颅内压力'],
  CVP: ['中心静脉压力'],
  CO: ['心排血量', '心排量'],
  VT: ['室速', '潮气容积'],
  PaO2: ['动脉氧分压'], PaCO2: ['动脉二氧化碳分压'],
  PPI: ['质子泵抑制药'], FiO2: ['吸入氧分数', '吸入氧体积分数'],
  SpO2: ['经皮脉搏血氧饱和度', '脉搏氧饱和度'],
};

function alreadyExplained(text, term, fullName, start, end) {
  const names = [fullName, ...(equivalentNames[normalized(term)] || [])];
  const left = text.slice(Math.max(0, start - 200), start)
    .replace(/[(（][A-Za-z][A-Za-z ,，.\-－/]{2,130}[，,]\s*$/, '')
    .replace(/[(（，、,:：\s]+$/, '');
  const right = text.slice(end, end + 160).replace(/^[(（，、,:：\s]+/, '');
  return names.some(name => left.endsWith(name) || right.startsWith(name));
}

/** Expand the first occurrence of each term in a passage. Escape the result if rendering HTML. */
export function expandAbbreviations(text, context = '') {
  if (typeof text !== 'string' || !text) return '';
  const seen = new Set();
  let result = '', at = 0;
  for (const {term, fullName, start, end} of ranges(text, context)) {
    const id = normalized(term) + '\t' + fullName;
    if (seen.has(id)) continue;
    seen.add(id);
    if (alreadyExplained(text, term, fullName, start, end)) continue;
    result += text.slice(at, end) + '（' + fullName + '）';
    at = end;
  }
  return result + text.slice(at);
}
