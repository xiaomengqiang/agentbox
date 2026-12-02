export const LIBRARY_SECTIONS = [
  { id: 'local', label: '本地', icon: 'monitor', description: '保存在本机的文件与创作成果' },
  { id: 'cloud', label: '云端', icon: 'cloud', description: '随时访问已保存到云端的资料' },
  { id: 'knowledge', label: '知识库', icon: 'book-open', description: '沉淀常用知识，让每一次回答都有据可依' },
];
export const LIBRARY_FILES = [
  { id:'l1', pathName:'Product Design', space:'local', name:'产品设计', type:'文件夹', icon:'folder', date:'2026-11-18 09:30', size:'3 个文件', parent:'', tone:'amber' },
  { id:'l2', space:'local', name:'AgentBox 产品介绍.pptx', type:'幻灯片', icon:'presentation', date:'2026-11-18 09:12', size:'8.4 MB', parent:'', tone:'orange' },
  { id:'l3', space:'local', name:'资料库交互设计.md', type:'文档', icon:'file-text', date:'2026-11-17 18:20', size:'24 KB', parent:'', tone:'blue', text:'# 资料库交互设计\n\n资料统一按本地、云端和知识库分类。\n\n支持卡片和列表两种展示方式，文件可以通过搜索快速定位。' },
  { id:'l4', space:'local', name:'用户调研汇总.xlsx', type:'表格', icon:'sheet', date:'2026-11-17 16:48', size:'1.2 MB', parent:'', tone:'green' },
  { id:'l5', space:'local', name:'品牌视觉参考.png', type:'图片', icon:'image', date:'2026-11-16 14:20', size:'3.6 MB', parent:'', tone:'purple' },
  { id:'l6', space:'local', name:'产品演示.html', type:'网页', icon:'globe', date:'2026-11-15 10:30', size:'128 KB', parent:'', tone:'blue' },
  { id:'l10', space:'local', name:'版本发布计划.md', type:'文档', icon:'file-text', date:'2026-11-14 17:00', size:'16 KB', parent:'', tone:'blue', text:'# 版本发布计划\n\n整理发布范围、验收节点与上线安排。' },
  { id:'l11', space:'local', name:'功能优先级.csv', type:'表格', icon:'sheet', date:'2026-11-14 11:20', size:'8 KB', parent:'', tone:'green', text:'功能,优先级\n资料搜索,P0\n文件预览,P1' },
  { id:'l12', space:'local', name:'首页设计稿.png', type:'图片', icon:'image', date:'2026-11-13 16:40', size:'2.8 MB', parent:'', tone:'purple' },
  { id:'l13', space:'local', name:'项目评审汇报.pptx', type:'幻灯片', icon:'presentation', date:'2026-11-13 10:00', size:'6.2 MB', parent:'', tone:'orange' },
  { id:'l14', space:'local', name:'会议纪要.txt', type:'文档', icon:'file-text', date:'2026-11-12 15:30', size:'4 KB', parent:'', tone:'blue', text:'会议纪要\n\n确认资料库的信息层级与文件管理流程。' },
  { id:'l15', space:'local', name:'活动落地页.html', type:'网页', icon:'globe', date:'2026-11-12 09:10', size:'96 KB', parent:'', tone:'blue' },
  { id:'l16', space:'local', name:'数据指标汇总.xlsx', type:'表格', icon:'sheet', date:'2026-11-11 18:00', size:'640 KB', parent:'', tone:'green' },
  { id:'l7', space:'local', name:'需求说明.md', type:'文档', icon:'file-text', date:'2026-11-18 09:30', size:'18 KB', parent:'l1', tone:'blue', text:'# 需求说明\n\n资料库用于集中管理文档、创作产物与知识。' },
  { id:'l8', space:'local', name:'交互流程.png', type:'图片', icon:'image', date:'2026-11-17 11:30', size:'2.1 MB', parent:'l1', tone:'purple' },
  { id:'l9', space:'local', name:'验收清单.xlsx', type:'表格', icon:'sheet', date:'2026-11-16 10:30', size:'48 KB', parent:'l1', tone:'green' },
  { id:'c1', pathName:'Project Files', space:'cloud', name:'项目资料', type:'文件夹', icon:'folder', date:'2026-11-18 08:50', size:'1 个文件', parent:'', tone:'amber' },
  { id:'c2', space:'cloud', name:'季度工作总结.md', type:'文档', icon:'file-text', date:'2026-11-17 17:10', size:'32 KB', parent:'', tone:'blue', text:'# 季度工作总结\n\n已完成需求梳理、方案设计和交互评审。\n\n下一阶段推进开发交付与体验验证。' },
  { id:'c3', space:'cloud', name:'竞品研究报告.pdf', type:'文档', icon:'file-text', date:'2026-11-16 16:30', size:'4.8 MB', parent:'', tone:'orange' },
  { id:'c4', space:'cloud', name:'年度计划.xlsx', type:'表格', icon:'sheet', date:'2026-11-15 09:20', size:'820 KB', parent:'', tone:'green' },
  { id:'c5', space:'cloud', name:'项目说明.md', type:'文档', icon:'file-text', date:'2026-11-18 08:50', size:'12 KB', parent:'c1', tone:'blue', text:'# 项目说明\n\n集中归档项目的关键资料。' },
];
export const LIBRARY_KNOWLEDGE = [
  { id:'personal', name:'我的知识库', scope:'personal', description:'个人工作笔记、项目经验与常用资料', date:'2026-11-18 09:30', tone:'blue' },
  { id:'product', name:'产品与解决方案', scope:'team', description:'产品手册、部署指南与常见问题', date:'2026-11-17 16:20', tone:'purple' },
  { id:'team', name:'团队协作指南', scope:'team', description:'工作规范、协作流程与新人入职资料', date:'2026-11-16 10:00', tone:'green' },
];
export const LIBRARY_KNOWLEDGE_FILES = [
  // External-source examples in both read-only team libraries.
  ...[
    {space:'product',provider:'drive',name:'产品方案云盘',documents:[['解决方案概览.md','汇总产品能力、典型场景与方案选型。'],['部署检查清单.md','检查网络、设备配置与部署验收事项。']]},
    {space:'product',provider:'tencent',name:'客户交付文档',documents:[['交付流程.md','记录交付准备、实施步骤与验收流程。'],['常见问题.md','整理客户使用过程中的常见问题与处理方法。']]},
    {space:'team',provider:'drive',name:'团队共享云盘',documents:[['协作规范.md','统一项目协作、资料归档与评审规范。'],['会议记录.md','记录团队例会结论与后续行动。']]},
    {space:'team',provider:'tencent',name:'团队制度文档',documents:[['入职任务清单.md','完成账号开通、团队介绍与入职培训。'],['工作流程.md','说明需求提交、任务分配与进度同步流程。']]},
  ].flatMap(source=>{
    const sourceId='external-'+source.space+'-'+source.provider;
    const folderId=sourceId+'-folder';
    const shared={space:source.space,sourceId,sourceProvider:source.provider,date:'2026-11-18 09:00',tone:'blue',status:'已完成'};
    return [{...shared,id:folderId,parent:'',name:source.name,type:'文件夹',icon:'folder',size:source.documents.length+' 个文件'},
      ...source.documents.map(([name,content],index)=>({...shared,id:sourceId+'-file-'+index,parent:folderId,name,type:'文档',icon:'file-text',size:'2 KB',text:'# '+name.replace('.md','')+'\n\n'+content}))];
  }),
  { id:'kp-folder', pathName:'Project Files', space:'personal', name:'项目资料', type:'文件夹', icon:'folder', date:'2026-11-18 09:30', size:'1 个文件夹', parent:'', tone:'amber' },
  { id:'kp-sub', pathName:'Design Guidelines', space:'personal', name:'设计规范', type:'文件夹', icon:'folder', date:'2026-11-18 09:30', size:'1 个文件', parent:'kp-folder', tone:'amber' },
  { id:'kp-doc', space:'personal', name:'资料库设计说明.md', type:'文档', icon:'file-text', date:'2026-11-18 09:30', size:'2 KB', parent:'kp-sub', tone:'blue', status:'已完成', text:'# 资料库设计说明\n\n采用树形目录管理资料，左侧定位文件，右侧阅读与编辑。' },
  { id:'kt-folder', pathName:'Product Resources', space:'product', name:'产品资料', type:'文件夹', icon:'folder', date:'2026-11-17 10:00', size:'1 个文件夹', parent:'', tone:'amber' },
  { id:'kt-sub', pathName:'Getting Started', space:'product', name:'快速入门', type:'文件夹', icon:'folder', date:'2026-11-17 10:00', size:'1 个文件', parent:'kt-folder', tone:'amber' },
  { id:'kt-doc', space:'product', name:'首次使用指南.md', type:'文档', icon:'file-text', date:'2026-11-17 10:00', size:'4 KB', parent:'kt-sub', tone:'blue', status:'已完成', text:'# 首次使用指南\n\n完成账号激活后，阅读产品资料并开始使用工作台。' },
  { id:'k1', space:'personal', name:'工作笔记.md', type:'文档', icon:'file-text', date:'2026-11-18 09:30', size:'12 KB', parent:'', tone:'blue', status:'已完成', text:'# 工作笔记\n\n## 本周进展\n完成资料库布局方案设计。\n\n## 设计原则\n个人内容可维护，团队内容只读。' },
  { id:'k2', space:'personal', name:'项目经验.txt', type:'文档', icon:'file-text', date:'2026-11-17 15:00', size:'6 KB', parent:'', tone:'blue', status:'已完成', text:'项目经验\n\n先明确目标与权限，再设计信息层级。\n把常用资料整理成知识，方便日后检索。' },
  { id:'k3', space:'product', name:'一体机产品手册.md', type:'文档', icon:'file-text', date:'2026-11-17 16:20', size:'18 KB', parent:'', tone:'blue', status:'已完成', text:'# 一体机产品手册\n\n一体机集成模型推理、智能体编排、资源管理与企业知识库。\n\n## 部署步骤\n连接设备与企业网络，完成管理员初始化，配置推理模型。' },
  { id:'k4', space:'product', name:'部署与运维指南.pdf', type:'文档', icon:'file-text', date:'2026-11-16 10:00', size:'2.4 MB', parent:'', tone:'orange', status:'已完成' },
  { id:'k5', space:'team', name:'新人入职指南.md', type:'文档', icon:'file-text', date:'2026-11-16 10:00', size:'12 KB', parent:'', tone:'blue', status:'已完成', text:'# 新人入职指南\n\n完成账号激活、加入所属部门，并阅读团队协作规范。\n项目资料统一归档，重要变更需经过负责人确认。' },
];

export const LIBRARY_SOURCES = [{
  id:'source-product', folderId:'source-product-folder', provider:'drive', name:'产品团队知识库',
  client:'cli_product_team_demo', secret:'', credentialConfigured:true, openId:'', url:'product_team_demo',
  deleteLinked:true, paths:['团队文档/产品资料/需求说明.md','团队文档/产品资料/版本计划.md'],
  auto:true, frequency:'daily', weekday:1, month:1, day:1, time:'09:00', demo:true,
  history:[{date:'2026-11-18 09:00',status:'成功',result:'新增 2 · 更新 0 · 删除 0 · 跳过 0 · 失败 0'}]
}];
export const LIBRARY_SOURCE_FILES = [
  {id:'source-product-folder',space:'personal',parent:'',name:'产品团队知识库',type:'文件夹',icon:'folder',tone:'blue',size:'2 个文件',date:'2026-11-18 09:00',sourceId:'source-product',sourceProvider:'drive'},
  ...['需求说明.md','版本计划.md'].map((name,i)=>({id:'source-product-file-'+i,space:'personal',parent:'source-product-folder',name,type:'文档',icon:'file-text',tone:'blue',size:'4 KB',date:'2026-11-18 09:00',status:'已完成',sourceId:'source-product',sourceProvider:'drive',text:'# '+name.replace('.md','')+'\n\n'+(i?'记录产品版本计划、发布范围与验收安排。':'整理产品目标、需求范围与验收标准。')}))
];
