import { useEffect, useState } from 'react'
import { BookOpen, Check, Clapperboard, Film, Plus, Search, Sparkles, Trash2, X, ExternalLink, Quote, Clock3, WandSparkles } from 'lucide-react'
import { Journal, Masthead, StoryReader, WorkArt, type Navigate, type Story, type Page } from './Journal'

type Novel = { id:string; title:string; author:string; year:string; description:string; tags:string[]; coverId?:number }
type Movie = { id:string; title:string; director:string; year:string; description:string; source:string; rights:string; tags:string[] }
type Excerpt = { id:string; novelId:string; text:string; chapter:string; context:string; tags:string[] }
type Scene = { id:string; movieId:string; title:string; timecode:string; description:string; mood:string; source:string; rights:string; tags:string[] }
type Link = { id:string; excerptId:string; sceneId:string; reason:string; relation:string }
type Project = { id:string; title:string; theme:string; concept:string; narration:string; shots:string; updated:string }
export type DB = { savedStories?:string[]; novels:Novel[]; movies:Movie[]; excerpts:Excerpt[]; scenes:Scene[]; links:Link[]; projects:Project[] }
const uid=()=>Math.random().toString(36).slice(2,10)
const starter:DB={
 novels:[
  {id:'n1',title:'霍乱时期的爱情',author:'加西亚·马尔克斯',year:'1985',description:'关于等待、时间、欲望与漫长爱情的小说。',tags:['等待','时间','爱情','记忆']},
  {id:'n2',title:'克林索尔的最后夏天',author:'赫尔曼·黑塞',year:'1919',description:'艺术、生命、夏日与消逝。',tags:['艺术','夏天','生命']},
  {id:'n3',title:'局外人',author:'阿尔贝·加缪',year:'1942',description:'荒诞、感知与人与世界之间的距离。',tags:['孤独','荒诞','阳光']}
 ],
 movies:[
  {id:'m1',title:'花样年华',director:'王家卫',year:'2000',description:'克制的情感、重复的日常与未完成的关系。',source:'人工录入 / 待补充来源',rights:'UNVERIFIED',tags:['等待','遗憾','雨','时间']},
  {id:'m2',title:'东京物语',director:'小津安二郎',year:'1953',description:'家庭、离别与日常生活中的时间。',source:'人工录入 / 待补充来源',rights:'UNVERIFIED',tags:['家庭','离别','时间']},
  {id:'m3',title:'潜行者',director:'安德烈·塔可夫斯基',year:'1979',description:'空间、信念与精神世界的视觉化。',source:'人工录入 / 待补充来源',rights:'UNVERIFIED',tags:['信念','空间','记忆']}
 ],
 excerpts:[
  {id:'e1',novelId:'n1',text:'人这一生最重要的事情，或许不是抵达，而是在漫长的时间里学会等待。',chapter:'示例摘录 · 请替换为核对后的原文',context:'演示用创作占位文字，并非原著引文。正式使用时请录入准确版本、章节和上下文。',tags:['等待','时间','爱情']},
  {id:'e2',novelId:'n2',text:'夏天像一场燃烧得过于明亮的梦，醒来时只剩下颜色。',chapter:'示例摘录 · 请替换为核对后的原文',context:'演示用创作占位文字，并非原著引文。',tags:['夏天','艺术','记忆']},
  {id:'e3',novelId:'n3',text:'世界的光线有时过于直接，以至于人无法躲进自己的解释里。',chapter:'示例摘录 · 请替换为核对后的原文',context:'演示用创作占位文字，并非原著引文。',tags:['阳光','荒诞','孤独']}
 ],
 scenes:[
  {id:'s1',movieId:'m1',title:'雨中的街道',timecode:'00:34:20',description:'狭窄街巷、潮湿路面、人物擦肩而过，镜头保持距离。',mood:'克制 / 遗憾',source:'待补充授权来源',rights:'UNVERIFIED',tags:['雨','等待','遗憾']},
  {id:'s2',movieId:'m2',title:'空荡的房间',timecode:'01:42:10',description:'人物离开后，静止空间继续留在画面中。',mood:'离别 / 平静',source:'待补充授权来源',rights:'UNVERIFIED',tags:['空房间','离别','时间']},
  {id:'s3',movieId:'m3',title:'水中的倒影',timecode:'00:51:05',description:'水面、倒影与缓慢移动的镜头形成不稳定的空间感。',mood:'梦境 / 不确定',source:'待补充授权来源',rights:'UNVERIFIED',tags:['水','记忆','空间']}
 ],
 links:[
  {id:'l1',excerptId:'e1',sceneId:'s1',reason:'文字中的等待并没有被一个正面的人物动作表现，而是被转译成擦肩而过、无法相遇的空间关系。',relation:'CONTRAST'},
  {id:'l2',excerptId:'e2',sceneId:'s2',reason:'夏日的消逝可以通过人物离开后仍然存在的空间来表达，让缺席成为画面的主体。',relation:'VISUAL MOTIF'}
 ],
 projects:[{id:'p1',title:'等待的人，离开的人',theme:'等待 / 错过',concept:'把等待从人物行为转译成空间：一个人始终没有出现，街道却不断有人经过。',narration:'有些等待没有终点。它只是让时间经过，让街道变得潮湿，让每一次擦肩而过都像一次回答。',shots:'1. 小说文字淡入；2. 雨中街道空镜；3. 人物擦肩；4. 留白与环境声；5. 片名落版。',updated:new Date().toISOString()}]
}
starter.novels.push(...[{"id":"n4","title":"百年孤独","author":"加西亚·马尔克斯","year":"1967","description":"布恩迪亚家族数代人的兴衰，交织孤独、记忆与历史循环。","tags":["魔幻现实主义","家族","孤独","历史"]},{"id":"n5","title":"活着","author":"余华","year":"1993","description":"普通人在时代变迁中承受命运起伏的故事。","tags":["命运","家庭","苦难"]},{"id":"n6","title":"许三观卖血记","author":"余华","year":"1995","description":"以普通人的生活折射家庭责任、尊严与时代。","tags":["家庭","尊严","生存"]},{"id":"n7","title":"兄弟","author":"余华","year":"2005","description":"两兄弟的命运呈现社会转型中的荒诞与复杂人性。","tags":["社会变迁","兄弟","荒诞"]},{"id":"n8","title":"围城","author":"钱钟书","year":"1947","description":"知识分子的婚恋与生活困境，充满机智讽刺。","tags":["婚姻","知识分子","讽刺"]},{"id":"n9","title":"边城","author":"沈从文","year":"1934","description":"湘西小城中的纯净人情、等待与命运错过。","tags":["乡土","爱情","等待"]},{"id":"n10","title":"呐喊","author":"鲁迅","year":"1923","description":"以短篇小说观察旧社会与人的精神困境。","tags":["现代文学","社会","启蒙"]},{"id":"n11","title":"骆驼祥子","author":"老舍","year":"1936","description":"车夫祥子在城市生活中经历希望与幻灭。","tags":["城市","命运","底层生活"]},{"id":"n12","title":"倾城之恋","author":"张爱玲","year":"1943","description":"乱世背景下都市男女的情感博弈。","tags":["爱情","都市","战争"]},{"id":"n13","title":"金锁记","author":"张爱玲","year":"1943","description":"欲望、金钱与压抑如何扭曲一个人的生命。","tags":["欲望","家庭","悲剧"]},{"id":"n14","title":"平凡的世界","author":"路遥","year":"1986","description":"普通人在时代浪潮中努力生活与追求尊严。","tags":["成长","农村","奋斗"]},{"id":"n15","title":"尘埃落定","author":"阿来","year":"1998","description":"以特殊家族的兴衰呈现土司制度与历史变迁。","tags":["历史","家族","民族"]},{"id":"n16","title":"一句顶一万句","author":"刘震云","year":"2009","description":"围绕孤独、沟通与寻找能够说话的人展开。","tags":["孤独","沟通","乡土"]},{"id":"n17","title":"长恨歌","author":"王安忆","year":"1995","description":"上海女性王琦瑶的一生与城市记忆。","tags":["上海","女性","时间"]},{"id":"n18","title":"额尔古纳河右岸","author":"迟子建","year":"2005","description":"鄂温克族人的生活、自然与文化记忆。","tags":["自然","民族","记忆"]},{"id":"n19","title":"追风筝的人","author":"卡勒德·胡赛尼","year":"2003","description":"友谊、背叛、愧疚与救赎的故事。","tags":["友谊","愧疚","救赎"]},{"id":"n20","title":"了不起的盖茨比","author":"F·斯科特·菲茨杰拉德","year":"1925","description":"爵士时代的财富幻梦与爱情幻灭。","tags":["美国文学","欲望","阶级"]},{"id":"n21","title":"麦田里的守望者","author":"J·D·塞林格","year":"1951","description":"少年霍尔顿在成人世界中寻找真实与归属。","tags":["成长","青春","疏离"]},{"id":"n22","title":"罪与罚","author":"陀思妥耶夫斯基","year":"1866","description":"犯罪、良知与精神救赎的心理探索。","tags":["俄罗斯文学","罪责","心理"]},{"id":"n23","title":"卡拉马佐夫兄弟","author":"陀思妥耶夫斯基","year":"1880","description":"家庭冲突中追问信仰、自由与道德。","tags":["信仰","伦理","家庭"]},{"id":"n24","title":"安娜·卡列尼娜","author":"列夫·托尔斯泰","year":"1877","description":"爱情、婚姻与社会规范之间的悲剧冲突。","tags":["爱情","婚姻","社会"]},{"id":"n25","title":"战争与和平","author":"列夫·托尔斯泰","year":"1869","description":"战争背景下多个家庭的命运与历史。","tags":["战争","历史","家庭"]},{"id":"n26","title":"变形记","author":"弗兰茨·卡夫卡","year":"1915","description":"格里高尔变成巨虫后面对家庭与社会的异化。","tags":["荒诞","异化","孤独"]},{"id":"n27","title":"审判","author":"弗兰茨·卡夫卡","year":"1925","description":"个体陷入无法理解的司法机器与存在困境。","tags":["官僚","荒诞","存在"]},{"id":"n28","title":"悉达多","author":"赫尔曼·黑塞","year":"1922","description":"一个年轻人寻找自我、智慧与精神安宁的旅程。","tags":["哲学","成长","自我"]},{"id":"n29","title":"荒原狼","author":"赫尔曼·黑塞","year":"1927","description":"现代人的分裂意识、孤独与自我探索。","tags":["孤独","精神","现代性"]},{"id":"n30","title":"挪威的森林","author":"村上春树","year":"1987","description":"青春、失去、记忆与情感创伤。","tags":["青春","失去","爱情"]},{"id":"n31","title":"海边的卡夫卡","author":"村上春树","year":"2002","description":"现实与梦境交错的成长寓言。","tags":["成长","梦境","命运"]},{"id":"n32","title":"雪国","author":"川端康成","year":"1937","description":"雪国风景中一段疏离而短暂的情感关系。","tags":["日本文学","孤独","美"]},{"id":"n33","title":"人间失格","author":"太宰治","year":"1948","description":"关于自我疏离、羞耻与社会面具的小说。","tags":["自我","疏离","存在"]},{"id":"n34","title":"鼠疫","author":"阿尔贝·加缪","year":"1947","description":"瘟疫围城中的恐惧、团结与人的责任。","tags":["瘟疫","人性","责任"]},{"id":"n35","title":"霍比特人","author":"J·R·R·托尔金","year":"1937","description":"比尔博意外踏上的冒险旅程。","tags":["奇幻","冒险","成长"]},{"id":"n36","title":"沙丘","author":"弗兰克·赫伯特","year":"1965","description":"生态、政治、宗教与权力交织的科幻史诗。","tags":["科幻","生态","权力"]},{"id":"n37","title":"美丽新世界","author":"阿道司·赫胥黎","year":"1932","description":"高度控制的社会对自由与人性的挑战。","tags":["反乌托邦","科技","自由"]},{"id":"n38","title":"1984","author":"乔治·奥威尔","year":"1949","description":"极权社会中的语言、记忆与个体自由。","tags":["反乌托邦","监控","权力"]},{"id":"n39","title":"第二性","author":"西蒙娜·德·波伏瓦","year":"1949","description":"关于女性处境、社会建构与自由的经典论述。","tags":["哲学","女性","社会"]},{"id":"n40","title":"小王子","author":"安托万·德·圣-埃克苏佩里","year":"1943","description":"以童话形式讨论爱、责任与理解。","tags":["童话","爱","责任"]}]);
starter.movies.push(...[{"id":"m4","title":"重庆森林","director":"王家卫","year":"1994","description":"两段都市爱情故事，以城市节奏、孤独与偶然相遇构成诗意。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["都市","孤独","爱情"]},{"id":"m5","title":"阿飞正传","director":"王家卫","year":"1990","description":"关于身份、记忆与无法安放的漂泊感。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["身份","记忆","漂泊"]},{"id":"m6","title":"一代宗师","director":"王家卫","year":"2013","description":"以武术人物的命运书写时代、离别与选择。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["武侠","时代","离别"]},{"id":"m7","title":"霸王别姬","director":"陈凯歌","year":"1993","description":"个人命运与时代变迁交织的艺术人生。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["历史","身份","艺术"]},{"id":"m8","title":"活着","director":"张艺谋","year":"1994","description":"普通家庭在时代变迁中的生存与失去。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家庭","历史","命运"]},{"id":"m9","title":"大红灯笼高高挂","director":"张艺谋","year":"1991","description":"封闭宅院中权力、规训与女性处境。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["女性","权力","空间"]},{"id":"m10","title":"饮食男女","director":"李安","year":"1994","description":"家庭餐桌上的代际关系与情感表达。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家庭","代际","日常"]},{"id":"m11","title":"喜宴","director":"李安","year":"1993","description":"家庭期待、身份与亲密关系之间的协商。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家庭","身份","爱情"]},{"id":"m12","title":"一一","director":"杨德昌","year":"2000","description":"透过一个家庭观察城市生活、成长与人生盲点。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家庭","城市","时间"]},{"id":"m13","title":"牯岭街少年杀人事件","director":"杨德昌","year":"1991","description":"青春、社会环境与身份焦虑的群像。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["青春","历史","社会"]},{"id":"m14","title":"悲情城市","director":"侯孝贤","year":"1989","description":"家族命运映照台湾历史记忆。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["历史","家族","记忆"]},{"id":"m15","title":"刺客聂隐娘","director":"侯孝贤","year":"2015","description":"以留白、自然与沉静镜头呈现抉择。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["武侠","留白","自然"]},{"id":"m16","title":"晚春","director":"小津安二郎","year":"1949","description":"父女关系与婚姻选择中的温柔克制。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家庭","婚姻","日常"]},{"id":"m17","title":"七武士","director":"黑泽明","year":"1954","description":"村庄共同抵御强敌的群像故事。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["武士","群像","勇气"]},{"id":"m18","title":"罗生门","director":"黑泽明","year":"1950","description":"同一事件的多重叙述追问真相与主观性。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["真相","叙事","人性"]},{"id":"m19","title":"花火","director":"北野武","year":"1997","description":"沉默、暴力与温柔交织的生命挽歌。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["孤独","生命","暴力"]},{"id":"m20","title":"小偷家族","director":"是枝裕和","year":"2018","description":"非传统家庭在社会边缘寻找亲情与归属。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家庭","社会","归属"]},{"id":"m21","title":"海街日记","director":"是枝裕和","year":"2015","description":"姐妹共同生活，在日常中修复亲情。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家庭","女性","日常"]},{"id":"m22","title":"无人知晓","director":"是枝裕和","year":"2004","description":"被忽视的孩子们在城市中艰难生活。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["儿童","社会","孤独"]},{"id":"m23","title":"驾驶我的车","director":"滨口龙介","year":"2021","description":"戏剧、创伤与倾听帮助人物面对失去。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["失去","沟通","戏剧"]},{"id":"m24","title":"花束般的恋爱","director":"土井裕泰","year":"2021","description":"一段恋情如何在共同兴趣与现实生活中变化。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["爱情","时间","成长"]},{"id":"m25","title":"情书","director":"岩井俊二","year":"1995","description":"书信与记忆唤起青春和逝去的情感。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["青春","记忆","爱情"]},{"id":"m26","title":"千与千寻","director":"宫崎骏","year":"2001","description":"少女在异世界中成长并寻找自我。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["动画","成长","奇幻"]},{"id":"m27","title":"幽灵公主","director":"宫崎骏","year":"1997","description":"自然与工业文明之间复杂的冲突。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["动画","自然","生态"]},{"id":"m28","title":"哈尔的移动城堡","director":"宫崎骏","year":"2004","description":"战争背景下关于爱、勇气与自我接纳的奇幻故事。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["动画","战争","爱情"]},{"id":"m29","title":"迷魂记","director":"阿尔弗雷德·希区柯克","year":"1958","description":"执念、身份与视觉幻象构成心理悬疑。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["悬疑","身份","执念"]},{"id":"m30","title":"后窗","director":"阿尔弗雷德·希区柯克","year":"1954","description":"窥视行为引出影像、证据与道德问题。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["悬疑","窥视","电影语言"]},{"id":"m31","title":"公民凯恩","director":"奥逊·威尔斯","year":"1941","description":"通过碎片化回忆追问权力人物的内心。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["记忆","权力","叙事"]},{"id":"m32","title":"教父","director":"弗朗西斯·福特·科波拉","year":"1972","description":"家族、权力与道德妥协的黑帮史诗。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["家族","权力","犯罪"]},{"id":"m33","title":"现代启示录","director":"弗朗西斯·福特·科波拉","year":"1979","description":"战争旅程逐渐变成对人性黑暗的凝视。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["战争","人性","疯狂"]},{"id":"m34","title":"巴黎，德州","director":"维姆·文德斯","year":"1984","description":"失语者重新寻找家庭、记忆与归属。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["公路","家庭","记忆"]},{"id":"m35","title":"柏林苍穹下","director":"维姆·文德斯","year":"1987","description":"天使旁观城市，思考感知、孤独与生命。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["城市","孤独","存在"]},{"id":"m36","title":"镜子","director":"安德烈·塔可夫斯基","year":"1975","description":"个人记忆、家庭影像与历史片段交错。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["记忆","家庭","诗意"]},{"id":"m37","title":"乡愁","director":"安德烈·塔可夫斯基","year":"1983","description":"异乡人的思念与精神流亡。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["乡愁","孤独","信仰"]},{"id":"m38","title":"八部半","director":"费德里科·费里尼","year":"1963","description":"导演创作危机中的现实、回忆与幻想。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["艺术","创作","梦境"]},{"id":"m39","title":"天堂电影院","director":"朱塞佩·托纳多雷","year":"1988","description":"电影、友谊与故乡记忆交织的成长故事。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["电影","记忆","成长"]},{"id":"m40","title":"海上钢琴师","director":"朱塞佩·托纳多雷","year":"1998","description":"钢琴家在船上度过一生，面对世界与选择。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["音乐","孤独","选择"]},{"id":"m41","title":"楚门的世界","director":"彼得·威尔","year":"1998","description":"一个人逐渐发现自己的生活被设计和观看。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["媒介","自由","现实"]},{"id":"m42","title":"银翼杀手","director":"雷德利·斯科特","year":"1982","description":"赛博朋克世界中追问记忆与人性。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["科幻","记忆","身份"]},{"id":"m43","title":"降临","director":"丹尼斯·维伦纽瓦","year":"2016","description":"语言、时间与失去构成独特的科幻叙事。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["科幻","语言","时间"]},{"id":"m44","title":"她","director":"斯派克·琼斯","year":"2013","description":"人与人工智能之间的亲密关系与孤独。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["科技","爱情","孤独"]},{"id":"m45","title":"寄生虫","director":"奉俊昊","year":"2019","description":"两个家庭的相遇揭示阶级结构与空间隐喻。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["阶级","家庭","空间"]},{"id":"m46","title":"燃烧","director":"李沧东","year":"2018","description":"青年、阶级与无法确认的真相构成悬疑。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["悬疑","阶级","欲望"]},{"id":"m47","title":"薄荷糖","director":"李沧东","year":"1999","description":"倒叙结构呈现一个人的创伤与时代轨迹。","source":"人工整理 / 建议补充合法观看来源","rights":"UNVERIFIED","tags":["时间","创伤","历史"]}]);
const KEY='literary-frame-db-v1'
const readDB=():DB=>{try{const x=localStorage.getItem(KEY);if(!x)return starter;const saved=JSON.parse(x) as DB;const merge=<T extends {title:string}>(base:T[],current:T[])=>{const seen=new Set(current.map(v=>v.title.trim().toLowerCase()));return [...current,...base.filter(v=>!seen.has(v.title.trim().toLowerCase()))]};return {...starter,...saved,novels:merge(starter.novels,saved.novels||[]),movies:merge(starter.movies,saved.movies||[])}}catch{return starter}}
const tags=(s:string)=>s.split(/[,，、]/).map(x=>x.trim()).filter(Boolean)
const download=(name:string,content:string,type='application/json')=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function App(){
 const [db,setDb]=useState<DB>(readDB),[page,setPage]=useState<Page>('home'),[query,setQuery]=useState(''),[modal,setModal]=useState(''),[editing,setEditing]=useState<any>(null),[story,setStory]=useState<Story | null>(null),[notice,setNotice]=useState('')
 const [cover,setCover]=useState(0)
 const [originStory,setOriginStory]=useState<Story | null>(null)
 const [selectedWork,setSelectedWork]=useState<{type:'novel'|'movie';id:string}|null>(null)
 const [activeProject,setActiveProject]=useState<string|null>(null)
 useEffect(()=>{localStorage.setItem(KEY,JSON.stringify(db))},[db])

 useEffect(()=>{
  const nodes=Array.from(document.querySelectorAll<HTMLElement>('.content:not(.page-home) > section, .content > .page-head, .content .work-card, .content .quote-card, .content .link-card, .content .project-card, .content .detail-section, .content .detail-spread, .content .stats'))
  if(!nodes.length)return
  if(!('IntersectionObserver' in window)){nodes.forEach(node=>node.classList.add('motion-visible'));return}
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('motion-visible');observer.unobserve(entry.target)}
   })
  },{threshold:0,rootMargin:'0px 0px -36px 0px'})
  nodes.forEach(node=>{node.classList.add('motion-reveal');observer.observe(node)})
  return ()=>observer.disconnect()
 },[page,selectedWork?.id,activeProject,query])

 const notify=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(''),2600)}
 const [covers,setCovers]=useState<Record<string,number>>({})
 useEffect(()=>{
  if (page !== 'novels' || !db.novels.length) return
  let alive=true
  const titles=db.novels.map(n=>n.title)
  const q=titles.map(t=>'"'+t.replace(/"/g,'')+'"').join(' OR ')
  fetch('https://openlibrary.org/search.json?q='+encodeURIComponent(q)+'&fields=title,author_name,cover_i&limit=100')
   .then(r=>r.ok?r.json():Promise.reject())
   .then(data=>{
    if(!alive)return
    const found:Record<string,number>={}
    for(const doc of data.docs||[]){
     if(!doc.cover_i||!doc.title)continue
     const match=db.novels.find(n=>n.title.toLowerCase()===String(doc.title).toLowerCase()&&(!doc.author_name?.length||doc.author_name.some((a:string)=>n.author.toLowerCase().includes(a.toLowerCase())||a.toLowerCase().includes(n.author.toLowerCase()))))
     if(match&&!found[match.id])found[match.id]=doc.cover_i
    }
    setCovers(found)
   }).catch(()=>{})
  return ()=>{alive=false}
 },[page,db.novels])
 const navigate: Navigate = (next, id) => {
  setPage(next)
  setQuery('')
  setOriginStory(story)
  setStory(null)
  setSelectedWork(id && (next === 'novels' || next === 'movies')
   ? {type:next === 'novels' ? 'novel' : 'movie', id} : null)
  setActiveProject(next === 'archive' && id ? id : null)
  window.scrollTo({top:0,behavior:'instant'})
 }
 const returnToStory = originStory && <button className="back-link" onClick={()=>{
  navigate('home')
  setStory(originStory)
 }}>← BACK TO STORY</button>
 const saved = db.savedStories ?? []
 const toggle = (entry: Story) => {
  const kept = saved.includes(entry.art)
  setDb({...db, savedStories:kept ? saved.filter(key => key !== entry.art) : [...saved,entry.art]})
  notify(kept ? 'REMOVED FROM SAVED STORIES' : 'STORY SAVED')
 }
 const journal = {db, go:navigate, read:setStory}
 const bookmarks = {saved, toggle}
 const filter = <label className="shelf-filter"><Search size={16}/>
  <input type="search" placeholder="Filter this collection…" aria-label="Filter this collection"
   value={query} onChange={e=>setQuery(e.target.value)}/>
 </label>
 const open=(kind:string,item:any=null)=>{setEditing(item);setModal(kind)}
 const filtered=(items:any[])=>items.filter(x=>JSON.stringify(x).toLowerCase().includes(query.toLowerCase()))
 const novelName=(id:string)=>db.novels.find(x=>x.id===id)?.title||'UNLINKED BOOK'
 const movieName=(id:string)=>db.movies.find(x=>x.id===id)?.title||'UNLINKED FILM'
 const excerpt=(id:string)=>db.excerpts.find(x=>x.id===id)
 const scene=(id:string)=>db.scenes.find(x=>x.id===id)
 const save=(kind:string,data:any)=>{
  const id=data.id||uid()
  if(kind==='novel')setDb(d=>({...d,novels:data.id?d.novels.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.novels]}))
  if(kind==='movie')setDb(d=>({...d,movies:data.id?d.movies.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.movies]}))
  if(kind==='excerpt')setDb(d=>({...d,excerpts:data.id?d.excerpts.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.excerpts]}))
  if(kind==='scene')setDb(d=>({...d,scenes:data.id?d.scenes.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.scenes]}))
  if(kind==='link')setDb(d=>({...d,links:data.id?d.links.map(x=>x.id===id?{...data,id}:x):[{...data,id},...d.links]}))
  if(kind==='project')setDb(d=>({...d,projects:data.id?d.projects.map(x=>x.id===id?{...data,id,updated:new Date().toISOString()}:x):[{...data,id,updated:new Date().toISOString()},...d.projects]}))
  setModal('');setEditing(null);notify('SAVED TO YOUR LOCAL ARCHIVE')
 }
 const remove=(kind:string,id:string)=>{if(!confirm('Delete this record? Related connections may need attention.'))return;setDb(d=>({...d,[kind]:((d as any)[kind] as any[]).filter(x=>x.id!==id)}));notify('RECORD DELETED')}
 const exportDB=()=>download('literary-frame-backup.json',JSON.stringify(db,null,2))
 const importDB=async(file:File)=>{
  try {
   const data = JSON.parse(await file.text())
   if (!Object.keys(starter).every(key=>Array.isArray(data[key])) ||
       (data.savedStories !== undefined && !Array.isArray(data.savedStories))) throw Error()
   if (!confirm('Replace the local archive with this backup?')) return
   setDb(data)
   navigate('home')
   notify('BACKUP IMPORTED')
  } catch {notify('INVALID FILE FORMAT')}
 }
 return <div className="app">
  <Masthead {...journal} page={page} onExport={exportDB} onImport={importDB}/>
  <main className="main">
   <div className={`content ${page === 'home' ? '' : 'page-arrive'} page-${page}`} key={`${page}-${selectedWork?.type||"list"}-${selectedWork?.id||"none"}`}>
    {page==='home'&&<>
    <Journal {...journal} {...bookmarks} index={cover} setIndex={setCover}/>
    <div className="journal-rest">
    <section className="section"><div className="section-head"><div><h2>Begin with a theme</h2></div></div><div className="theme-grid">{[['等待','WAITING','A lifetime can pass in waiting.'],['孤独','SOLITUDE','The distance between a person and the world.'],['记忆','MEMORY','Moments that refuse to be kept.'],['时间','TIME','How time changes everything.']].map(([a,b,c])=><button className="theme-card" key={a} onClick={()=>{navigate('lab');setEditing({theme:a});setModal('idea')}}><span>{b}</span><strong>{a}</strong><small>{c}</small><i>↗</i></button>)}</div></section>
    <section className="section"><div className="section-head"><div><h2>Recent connections</h2></div><button className="subtle-btn" onClick={()=>navigate('links')}>VIEW ALL ↗</button></div><div className="connection-list">{db.links.slice(0,3).map(l=><div className="connection-row" key={l.id}><div className="connection-type">{l.relation}</div><div className="connection-main"><b>{excerpt(l.excerptId)?.text||'SOURCE PASSAGE REMOVED'}</b><span>{novelName(excerpt(l.excerptId)?.novelId||'')}</span></div><div className="connection-arrow">↔</div><div className="connection-main scene-main"><b>{scene(l.sceneId)?.title||'SOURCE SCENE REMOVED'}</b><span>{movieName(scene(l.sceneId)?.movieId||'')}</span></div><button aria-label="View connections" className="row-open" onClick={()=>navigate('links')}>↗</button></div>)}</div></section>
    <section className="stats">{[['Books',db.novels.length],['Films',db.movies.length],['Passages',db.excerpts.length],['Scenes',db.scenes.length],['Connections',db.links.length],['Projects',db.projects.length]].map(([a,b])=><div className="stat" key={a}><span className="stat-label">{a}</span><div className="stat-num">{b}</div></div>)}</section>
    </div>
    </>}
    {page==='novels'&&<>{selectedWork?.type==='novel'&&db.novels.some(n=>n.id===selectedWork.id)?(()=>{const n=db.novels.find(x=>x.id===selectedWork.id)!;const excerpts=db.excerpts.filter(e=>e.novelId===n.id);const related=db.links.filter(l=>excerpts.some(e=>e.id===l.excerptId));return <section className="work-detail">{returnToStory}<button className="back-link" onClick={()=>navigate('novels')}>← BACK TO LIBRARY</button><div className="detail-spread"><div className="detail-art novel-detail-art"><WorkArt title={n.title} kind="novels" coverId={n.coverId||covers[n.id]}/></div>
<div className="detail-copy"><div className="eyebrow">LITERARY PORTRAIT / {n.year||'—'}</div><h1>{n.title}</h1><div className="detail-byline">{n.author}</div><p>{n.description}</p><div className="tag-row">{n.tags.map(t=><span className="tag" key={t}>{t}</span>)}</div><div className="detail-actions"><button className="primary-btn" onClick={()=>open('novel',n)}>EDIT DETAILS</button><button className="text-btn" onClick={()=>open('excerpt',{novelId:n.id})}>＋ ADD PASSAGE</button></div></div></div><div className="detail-section"><div className="section-head"><div><div className="eyebrow">PASSAGES & NOTES</div><h2>PASSAGES & NOTES</h2></div><span className="section-aside">{excerpts.length} FRAGMENTS</span></div>{excerpts.length?<div className="quote-grid">{excerpts.map(e=><article className="quote-card" key={e.id}><Quote size={17}/><p>{e.text}</p><div className="quote-meta">{e.chapter}</div><div className="tag-row">{e.tags.map(t=><span className="tag" key={t}>{t}</span>)}</div><button className="edit-link" onClick={()=>open('excerpt',e)}>EDIT FRAGMENT ↗</button></article>)}</div>:<p className="detail-empty">No passages yet. Save a line worth returning to.</p>}</div><div className="detail-section"><div className="section-head"><div><div className="eyebrow">CROSS-MEDIA ECHOES</div><h2>ECHOES ACROSS WORKS</h2></div><span className="section-aside">{related.length} CONNECTIONS</span></div>{related.length?<div className="connection-list">{related.map(l=>{const e=excerpt(l.excerptId),sc=scene(l.sceneId);return <div className="connection-row" key={l.id}><div className="connection-type">{l.relation}</div><div className="connection-main"><b>{e?.text||'SOURCE PASSAGE REMOVED'}</b><span>{n.title}</span></div><div className="connection-arrow">↔</div><div className="connection-main"><b>{sc?.title||'SOURCE SCENE REMOVED'}</b><span>{movieName(sc?.movieId||'')}</span></div><button aria-label="View connections" className="row-open" onClick={()=>navigate('links')}>↗</button></div>})}</div>:<p className="detail-empty">No connections yet. Find a film scene that echoes a passage.</p>}</div></section>})():<><PageHead eyebrow="THE LITERARY ARCHIVE" title="LITERATURE" desc="A considered collection of books, passages, characters and recurring themes." action="ADD A BOOK" onAction={()=>open('novel')}/>
{filter}
<div className="editorial-collection-grid">{filtered(db.novels).map(n=><article className="work-card novel-card" key={n.id}><div className="card-top"><span className="card-kind">LITERATURE / {n.year||'—'}</span><button className="more-btn" onClick={()=>open('novel',n)}>EDIT</button></div><button className="shelf-art" aria-label={"Open " + n.title} onClick={()=>navigate('novels',n.id)}><WorkArt title={n.title} kind="novels" coverId={n.coverId||covers[n.id]}/></button>
<h3>{n.title}</h3><div className="work-byline">{n.author}</div><p>{n.description}</p><div className="tag-row">{n.tags.map((t:string)=><span className="tag" key={t}>{t}</span>)}</div><div className="card-bottom"><span>{db.excerpts.filter(e=>e.novelId===n.id).length} TEXT FRAGMENTS</span><button onClick={()=>navigate('novels',n.id)}>OPEN ARCHIVE ↗</button><button onClick={()=>open('excerpt',{novelId:n.id})}>＋ ADD PASSAGE</button></div><button className="delete-corner" onClick={()=>remove('novels',n.id)} title="DELETE"><Trash2 size={14}/></button></article>)}</div><div className="subsection"><div className="section-head"><div><div className="eyebrow">TEXT FRAGMENTS</div><h2>TEXT FRAGMENTS</h2></div><button className="primary-btn small" onClick={()=>open('excerpt')}>＋ ADD PASSAGE</button></div><div className="quote-grid">{filtered(db.excerpts).map(e=><div className="quote-card" key={e.id}><Quote size={17}/><p>{e.text}</p><div className="quote-meta">{novelName(e.novelId)} · {e.chapter}</div><div className="tag-row">{e.tags.map((t:string)=><span className="tag" key={t}>{t}</span>)}</div><button className="edit-link" onClick={()=>open('excerpt',e)}>EDIT FRAGMENT ↗</button></div>)}</div></div></>}</>}
    {page==='movies'&&<>{selectedWork?.type==='movie'&&db.movies.some(m=>m.id===selectedWork.id)?(()=>{const m=db.movies.find(x=>x.id===selectedWork.id)!;const scenes=db.scenes.filter(sc=>sc.movieId===m.id);const related=db.links.filter(l=>scenes.some(sc=>sc.id===l.sceneId));return <section className="work-detail">{returnToStory}<button className="back-link" onClick={()=>navigate('movies')}>← BACK TO CINEMA</button><div className="detail-spread movie-spread"><div className="detail-art movie-detail-art"><WorkArt title={m.title} kind="movies"/></div>
<div className="detail-copy"><div className="eyebrow">CINEMATIC PORTRAIT / {m.year||'—'}</div><h1>{m.title}</h1><div className="detail-byline">{m.director} · {m.year}</div><p>{m.description}</p><div className="tag-row">{m.tags.map(t=><span className="tag" key={t}>{t}</span>)}</div><div className="rights-line"><span className={`rights-dot ${m.rights==='LICENSED'?'ok':''}`}/>{m.rights}</div><div className="detail-actions"><button className="primary-btn" onClick={()=>open('movie',m)}>EDIT DETAILS</button><button className="text-btn" onClick={()=>open('scene',{movieId:m.id})}>＋ ADD SCENE</button></div></div></div><div className="detail-section"><div className="section-head"><div><div className="eyebrow">FRAME BY FRAME</div><h2>SCENES & SHOTS</h2></div><span className="section-aside">{scenes.length} SCENE NOTES</span></div>{scenes.length?<div className="scene-list">{scenes.map(sc=><div className="scene-row" key={sc.id}><div className="scene-time"><Clock3 size={13}/>{sc.timecode}</div><div className="scene-info"><b>{sc.title}</b><span>{sc.description}</span></div><span className="scene-mood">{sc.mood}</span><button className="more-btn" onClick={()=>open('scene',sc)}>EDIT</button></div>)}</div>:<p className="detail-empty">No scene notes yet. Start with a composition, a timecode or a feeling.</p>}</div><div className="detail-section"><div className="section-head"><div><div className="eyebrow">LITERARY ECHOES</div><h2>LITERARY ECHOES</h2></div><span className="section-aside">{related.length} CONNECTIONS</span></div>{related.length?<div className="connection-list">{related.map(l=>{const e=excerpt(l.excerptId),sc=scene(l.sceneId);return <div className="connection-row" key={l.id}><div className="connection-type">{l.relation}</div><div className="connection-main"><b>{e?.text||'SOURCE PASSAGE REMOVED'}</b><span>{novelName(e?.novelId||'')}</span></div><div className="connection-arrow">↔</div><div className="connection-main"><b>{sc?.title||'SOURCE SCENE REMOVED'}</b><span>{m.title}</span></div><button aria-label="View connections" className="row-open" onClick={()=>navigate('links')}>↗</button></div>})}</div>:<p className="detail-empty">No literary echoes yet. Choose a scene and discover which passage it speaks to.</p>}</div></section>})():<><PageHead eyebrow="THE CINEMATIC ARCHIVE" title="CINEMA" desc="A study of scenes, compositions, movement and visual motifs." action="ADD A FILM" onAction={()=>open('movie')}/><div className="notice"><Clapperboard size={17}/><span>Keep notes, timecodes and rights here. Film files stay with their sources.</span><a href="https://www.pansou1.com/" target="_blank" rel="noreferrer">SEARCH EXTERNAL SOURCES <ExternalLink size={13}/></a></div>
{filter}
<div className="editorial-collection-grid">{filtered(db.movies).map(m=><article className="work-card movie-card" key={m.id}><div className="card-top"><span className="card-kind">CINEMA / {m.year||'—'}</span><button className="more-btn" onClick={()=>open('movie',m)}>EDIT</button></div><button className="shelf-art" aria-label={"Open " + m.title} onClick={()=>navigate('movies',m.id)}><WorkArt title={m.title} kind="movies"/></button>
<h3>{m.title}</h3><div className="work-byline">{m.director}</div><p>{m.description}</p><div className="tag-row">{m.tags.map((t:string)=><span className="tag" key={t}>{t}</span>)}</div><div className="rights-line"><span className={`rights-dot ${m.rights==='LICENSED'?'ok':''}`}/>{m.rights}</div><div className="card-bottom"><span>{db.scenes.filter(sc=>sc.movieId===m.id).length} SCENE NOTES</span><button onClick={()=>navigate('movies',m.id)}>OPEN ARCHIVE ↗</button><button onClick={()=>open('scene',{movieId:m.id})}>＋ ADD SCENE</button></div><button className="delete-corner" onClick={()=>remove('movies',m.id)} title="DELETE"><Trash2 size={14}/></button></article>)}</div><div className="subsection"><div className="section-head"><div><div className="eyebrow">SCENE NOTES</div><h2>SCENES & SHOTS</h2></div><button className="primary-btn small" onClick={()=>open('scene')}>＋ ADD SCENE</button></div><div className="scene-list">{filtered(db.scenes).map(sc=><div className="scene-row" key={sc.id}><div className="scene-time"><Clock3 size={13}/>{sc.timecode}</div><div className="scene-info"><b>{sc.title}</b><span>{movieName(sc.movieId)} · {sc.description}</span></div><span className="scene-mood">{sc.mood}</span><button className="more-btn" onClick={()=>open('scene',sc)}>EDIT</button><button className="icon-btn" onClick={()=>remove('scenes',sc.id)}><Trash2 size={14}/></button></div>)}</div></div></>}</>}
    {page==='links'&&<><PageHead eyebrow="CROSS-MEDIA CONNECTIONS" title="CONNECTIONS" desc="Similarity is only one possibility. Contrast, metaphor and unexpected affinities belong here too." action="CREATE CONNECTION" onAction={()=>open('link')}/>
{filter}
<div className="link-stack">{filtered(db.links).map(l=><article className="link-card" key={l.id}><div className="link-card-head"><span className="eyebrow">CONNECTION / {l.id.toUpperCase()}</span><span className="relation-pill">{l.relation}</span></div><div className="link-pair"><div className="link-side"><span className="link-label"><BookOpen size={14}/> TEXT FRAGMENTS</span><blockquote>{excerpt(l.excerptId)?.text||'SOURCE PASSAGE REMOVED'}</blockquote><small>{novelName(excerpt(l.excerptId)?.novelId||'')}</small></div><div className="link-symbol">↔</div><div className="link-side"><span className="link-label"><Film size={14}/> FILM SCENES</span><h3>{scene(l.sceneId)?.title||'SOURCE SCENE REMOVED'}</h3><p>{scene(l.sceneId)?.description||'SOURCE SCENE REMOVED'}</p><small>{movieName(scene(l.sceneId)?.movieId||'')} · {scene(l.sceneId)?.timecode}</small></div></div><div className="reason"><b>WHY THEY CONNECT</b><p>{l.reason}</p></div><div className="link-foot"><span>EDITORIAL NOTE / CURATOR'S INTERPRETATION</span><button className="edit-link" onClick={()=>open('link',l)}>EDIT CONNECTION ↗</button><button className="edit-link danger" onClick={()=>remove('links',l.id)}>DELETE</button></div></article>)}</div></>}
    {page==='lab'&&<LabStudio db={db} novelName={novelName} movieName={movieName} onCreate={(draft:any)=>open('project',draft)} />}
    {page==='archive'&&<>{activeProject&&db.projects.some(p=>p.id===activeProject)?<ProjectDesk project={db.projects.find(p=>p.id===activeProject)} onSave={(data:Project,returnToList:boolean)=>{save('project',data);if(returnToList)navigate('archive')}} onBack={()=>navigate('archive')}/>:<><PageHead eyebrow="YOUR CREATIVE JOURNAL" title="PROJECTS" desc="Shape an idea into a work you can keep refining." action="NEW PROJECT" onAction={()=>open('project')}/>{filter}<div className="project-grid">{filtered(db.projects).map(p=><article className="project-card" key={p.id}><div className="project-top"><span className="card-kind">PROJECT NOTE</span><span className="project-date">{new Date(p.updated).toLocaleDateString('zh-CN')}</span></div><h3>{p.title}</h3><div className="project-theme">{p.theme}</div><p>{p.concept}</p><div className="project-preview"><span>NARRATION EXCERPT</span>{p.narration||'NO NARRATION YET'}</div><div className="project-bottom"><button className="edit-link" onClick={()=>navigate('archive',p.id)}>OPEN EDITING SUITE ↗</button><button className="edit-link" onClick={()=>open('project',p)}>QUICK EDIT</button><button className="edit-link danger" onClick={()=>remove('projects',p.id)}>DELETE</button></div></article>)}</div></>}</>}
   </div>
   <footer className="footer"><span>LITERARY FRAME © 2026</span><span>BETWEEN LITERATURE & CINEMA</span><span>ORIGINAL EDITORIAL IMAGES · AI-GENERATED</span></footer>
  </main>
  {story && <StoryReader {...bookmarks} db={db} go={navigate} story={story} close={()=>setStory(null)}/>}
  {modal&&<Modal key={modal} kind={modal} item={editing} db={db} onClose={()=>{setModal('');setEditing(null)}} onSave={save} onIdea={(theme:string)=>{setModal('project');setEditing({title:`A visual study of ${theme}`,theme,concept:`Explore the connection between literature and cinema through ${theme}.`})}}/>}
  {notice&&<div className="toast" role="status">{notice}</div>}
 </div>
}


function ProjectDesk({project,onSave,onBack}:any){
 const [v,setV]=useState<any>({...project})
 const [tab,setTab]=useState('script')
 const set=(key:string,value:string)=>setV((old:any)=>({...old,[key]:value}))
 const complete=[v.concept,v.narration,v.shots].filter((x:string)=>x?.trim()).length
 return <div className="project-desk">
  <div className="desk-toolbar"><button className="text-btn" onClick={onBack}>← BACK TO PROJECTS</button><span className="eyebrow">PROJECT / EDITING SUITE</span><button className="primary-btn" onClick={()=>onSave(v)}><Check size={15}/> SAVE CHANGES</button></div>
  <div className="desk-heading"><div className="eyebrow">YOUR STORY, YOUR CUT</div><input className="desk-title" value={v.title||''} onChange={e=>set('title',e.target.value)} placeholder="NAME YOUR FILM"/><input className="desk-theme" value={v.theme||''} onChange={e=>set('theme',e.target.value)} placeholder="THEME / KEYWORDS"/></div>
  <div className="desk-progress"><span>PROJECT PROGRESS</span><div><i style={{width:(complete/3*100)+'%'}}/></div><b>{complete}/3</b></div>
  <div className="desk-tabs">{[['script','SCRIPT'],['storyboard','STORYBOARD'],['preview','PREVIEW']].map(([id,label])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}>{label}</button>)}</div>
  {tab==='script'&&<div className="desk-writing-grid"><label><span>01 / CREATIVE CONCEPT</span><textarea value={v.concept||''} onChange={e=>set('concept',e.target.value)} placeholder="What story are you telling? What should remain with the viewer?"/></label><label><span>02 / VOICEOVER & TEXT</span><textarea className="desk-large" value={v.narration||''} onChange={e=>set('narration',e.target.value)} placeholder="Write the voiceover. Keep title, author, edition and page details for every quotation."/></label></div>}
  {tab==='storyboard'&&<div className="desk-storyboard"><div className="desk-storyboard-head"><div><div className="eyebrow">SEQUENCE / SHOT LIST</div><h3>SHOT LIST & EDITING RHYTHM</h3><p>One shot per line, arranged in sequence. Refine image, sound and transitions here.</p></div><span>{(v.shots||'').split('\n').filter((x:string)=>x.trim()).length} SHOTS / SEQUENCES</span></div><textarea value={v.shots||''} onChange={e=>set('shots',e.target.value)} placeholder={'01 | WIDE: An empty street. Rain arrives first.\n02 | CLOSE-UP: Water trails on a window.\n03 | VOICEOVER: Hold the frame for two seconds.'} /><div className="desk-tip">TIP: Use a new line for each shot. Mark edit points with timecodes, e.g. 00:00–00:08.</div></div>}
  {tab==='preview'&&<article className="desk-preview"><div className="eyebrow">LITERARY FRAME / ROUGH CUT</div><h2>{v.title||'UNTITLED PROJECT'}</h2><div className="project-theme">{v.theme||'NO THEME SET'}</div><p>{v.concept||'NO CREATIVE CONCEPT YET.'}</p><div className="desk-preview-section"><span>VOICE OVER</span><blockquote>{v.narration||'Your voiceover will appear here.'}</blockquote></div><div className="desk-preview-section"><span>SHOT LIST</span><pre>{v.shots||'No shots arranged yet.'}</pre></div></article>}
  <div className="desk-bottom"><span>Changes are saved to this browser's local archive.</span><button className="primary-btn" onClick={()=>onSave(v,true)}><Check size={15}/> SAVE & RETURN</button></div>
 </div>
}

function LabStudio({db,novelName,movieName,onCreate}:any){
 const [theme,setTheme]=useState('孤独')
 const [selected,setSelected]=useState<string[]>([])
 const [searched,setSearched]=useState(false)
 const suggestions=['孤独','等待','记忆','离别','时间','欲望']
 const score=(item:any,kind:string)=>{
  const words=theme.toLowerCase().split(/[，。！？、\s/]+/).filter((x:string)=>x.length>0)
  const text=[item.text,item.title,item.description,item.mood,...(item.tags||[])].join(' ').toLowerCase()
  return words.reduce((n:number,w:string)=>n+(text.includes(w)?(w.length>1?3:1):0),0)
 }
 const excerpts=db.excerpts.map((item:any)=>({...item,_score:score(item,'excerpt')})).sort((a:any,b:any)=>b._score-a._score)
 const scenes=db.scenes.map((item:any)=>({...item,_score:score(item,'scene')})).sort((a:any,b:any)=>b._score-a._score)
 const ranked=(items:any[])=>items.filter(x=>x._score>0).concat(items.filter(x=>x._score===0)).slice(0,6)
 const books=ranked(excerpts),films=ranked(scenes)
 const toggle=(id:string)=>setSelected((old:string[])=>old.includes(id)?old.filter(x=>x!==id):[...old,id])
 const selectedExcerpts=selected.filter(id=>id.startsWith('e:')).map(id=>db.excerpts.find((x:any)=>'e:'+x.id===id)).filter(Boolean)
 const selectedScenes=selected.filter(id=>id.startsWith('s:')).map(id=>db.scenes.find((x:any)=>'s:'+x.id===id)).filter(Boolean)
 const makeDraft=()=>{
  const quoteText=selectedExcerpts.map((x:any)=>'「'+x.text+'」——'+novelName(x.novelId)).join('\n\n')
  const sceneText=selectedScenes.map((x:any)=>x.title+'（'+movieName(x.movieId)+' / '+x.timecode+'）\n'+x.description).join('\n\n')
  onCreate({title:'关于「'+theme+'」的影像实验',theme,concept:'围绕「'+theme+'」建立文学与电影之间的叙事联系。\n\nSelected passages: '+selectedExcerpts.length+'; film scenes: '+selectedScenes.length+'.',narration:quoteText,shots:sceneText})
 }
 return <div className="lab-studio">
  <PageHead eyebrow="THE CREATIVE LABORATORY" title="STUDIO" desc="Start with a theme. Bring words and moving images onto the same moodboard." />
  <section className="lab-console">
   <div className="lab-console-top"><span className="eyebrow">01 / FIND A THREAD</span><span className="lab-live"><i/> LOCAL MATERIAL INDEX</span></div>
   <label className="lab-prompt-label" htmlFor="lab-theme">WHAT ARE YOU LOOKING FOR?</label>
   <div className="lab-input"><input id="lab-theme" value={theme} onChange={e=>{setTheme(e.target.value);setSearched(false)}} onKeyDown={e=>{if(e.key==='Enter')setSearched(true)}} placeholder="Enter a mood, image or question…"/><button className="primary-btn" onClick={()=>setSearched(true)}><Sparkles size={15}/> FIND INSPIRATION</button></div>
   <div className="quick-themes"><span>START WITH</span>{suggestions.map(t=><button className={theme===t?'selected':''} key={t} onClick={()=>{setTheme(t);setSearched(true)}}>{t}</button>)}</div>
   <div className="lab-console-foot"><span>SEARCHING YOUR PRIVATE COLLECTION</span><span>NO SOURCE TEXT IS GENERATED OR FABRICATED</span></div>
  </section>
  <div className="lab-board-head"><div><div className="eyebrow">02 / THE MOODBOARD</div><h2>{theme||'UNTITLED THEME'} <span>MOODBOARD</span></h2></div><div className="lab-board-count">{books.length} TEXT FRAGMENTS <b>·</b> {films.length} FILM SCENES</div></div>
  <div className="lab-board">
   <section className="lab-column"><div className="lab-column-head"><span><BookOpen size={15}/> LITERATURE / TEXT</span><small>{db.excerpts.length} MATERIALS</small></div>
    {books.length?books.map((x:any,i:number)=><article className="lab-material-card" key={x.id}><div className="lab-material-meta"><span>QUOTE / {String(i+1).padStart(2,'0')}</span><label><input type="checkbox" checked={selected.includes('e:'+x.id)} onChange={()=>toggle('e:'+x.id)}/> ADD TO MOODBOARD</label></div><blockquote>{x.text}</blockquote><div className="lab-material-source">{novelName(x.novelId)}{x.chapter?' · '+x.chapter:''}</div><div className="lab-tags">{(x.tags||[]).map((t:string)=><span key={t}>{t}</span>)}</div></article>):<div className="lab-empty">NO PASSAGES YET. ADD A PASSAGE IN LITERATURE.。</div>}
   </section>
   <section className="lab-column"><div className="lab-column-head"><span><Film size={15}/> CINEMA / FRAME</span><small>{db.scenes.length} MATERIALS</small></div>
    {films.length?films.map((x:any,i:number)=><article className="lab-material-card film" key={x.id}><div className="lab-material-meta"><span>SCENE / {String(i+1).padStart(2,'0')}</span><label><input type="checkbox" checked={selected.includes('s:'+x.id)} onChange={()=>toggle('s:'+x.id)}/> ADD TO MOODBOARD</label></div><h3>{x.title}</h3><p>{x.description}</p><div className="lab-material-source">{movieName(x.movieId)} · {x.timecode||'TIMECODE TBD'}</div><div className="lab-tags">{[x.mood,...(x.tags||[])].filter(Boolean).map((t:string)=><span key={t}>{t}</span>)}</div></article>):<div className="lab-empty">NO FILM SCENES YET. ADD A SCENE IN CINEMA.</div>}
   </section>
  </div>
  <section className="lab-selection"><div><div className="eyebrow">03 / YOUR CUT</div><h3>YOUR SELECTED MATERIALS</h3><p>Bring passages and frames together to shape your own interpretation.</p></div><div className="lab-selection-numbers"><span><b>{selectedExcerpts.length}</b> TEXT</span><span><b>{selectedScenes.length}</b> FRAME</span></div><button className="primary-btn" disabled={!theme.trim()||selected.length===0} onClick={makeDraft}><Plus size={15}/> BUILD A PROJECT</button></section>
  <div className="lab-footnote"><Sparkles size={15}/> Results are ranked by local tags, titles and descriptions. They are creative prompts, not claims of authorial intent.</div>
 </div>
}

function PageHead({eyebrow,title,desc,action,onAction}:any){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action&&<button className="primary-btn" onClick={onAction}><Plus size={16}/>{action}</button>}</div>}
function Modal({kind,item,db,onClose,onSave,onIdea}:any){
 const [v,setV]=useState<any>({...item, tags:Array.isArray(item?.tags)?item.tags.join(', '):(item?.tags||'')})
 const set=(k:string,x:any)=>setV((p:any)=>({...p,[k]:x}))
 const field=(label:string,key:string,placeholder='',multi=false)=><label className="form-field"><span>{label}</span>{multi?<textarea value={v[key]||''} placeholder={placeholder} onChange={e=>set(key,e.target.value)} rows={3}/>:<input value={v[key]||''} placeholder={placeholder} onChange={e=>set(key,e.target.value)}/>}</label>
 const select=(label:string,key:string,options:any[])=> <label className="form-field"><span>{label}</span><select value={v[key]||''} onChange={e=>set(key,e.target.value)}>{options.map(o=><option value={o.value} key={o.value}>{o.label}</option>)}</select></label>
 const opts=(items:any[],empty:string)=>[{value:'',label:empty},...items.map(x=>({value:x.id,label:x.title||x.text?.slice(0,28)}))]
 const kindMap:any={novel:['ADD A BOOK','EDIT BOOK'],movie:['ADD A FILM','EDIT FILM'],excerpt:['ADD PASSAGE','EDIT PASSAGE'],scene:['ADD SCENE','EDIT SCENE'],link:['CREATE CONNECTION','EDIT CONNECTION'],project:['NEW PROJECT','EDIT PROJECT'],idea:['EXPLORE A THEME','TURN INSPIRATION INTO A PROJECT']}
 const title=(kindMap[kind]||['EDIT','EDIT'])[item?.id?1:0]
 const submit=()=>{if(kind==='idea'){onIdea(v.theme||'UNTITLED THEME');return}const data={...v};if(kind==='novel'||kind==='movie')data.tags=tags(v.tags||'');if(kind==='excerpt'||kind==='scene')data.tags=tags(v.tags||'');if(kind==='link'&&!data.relation)data.relation='THEMATIC';onSave(kind,data)}
 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modal-head"><div><div className="eyebrow">LITERARY FRAME / EDITOR</div><h2>{title}</h2></div><button className="icon-btn" onClick={onClose}><X size={18}/></button></div><div className="modal-body">
 {kind==='novel'&&<>{field('TITLE','title','e.g. One Hundred Years of Solitude')}{field('AUTHOR','author','Author name')}<div className="form-row">{field('PUBLICATION YEAR','year','Year')}{field('TAGS','tags','Separate with commas')}</div>{field('SYNOPSIS / NOTES','description','Themes, context and reading notes',true)}</>}
 {kind==='movie'&&<>{field('FILM TITLE','title','e.g. Tokyo Story')}{field('DIRECTOR','director','Director name')}<div className="form-row">{field('RELEASE YEAR','year','Year')}{select('RIGHTS STATUS','rights',['UNVERIFIED','PUBLIC DOMAIN / EXPIRED','LICENSED','RESEARCH REFERENCE ONLY','NOT CLEARED FOR USE'].map(x=>({value:x,label:x})))}</div>{field('FILM SOURCE / REFERENCE URL','source','Official page, database or licensed source')}{field('TAGS','tags','Separate with commas')}{field('FILM SYNOPSIS','description','Visual style, themes and viewing notes',true)}</>}
 {kind==='excerpt'&&<>{select('SOURCE BOOK','novelId',opts(db.novels,'SELECT A BOOK'))}{field('TEXT FRAGMENT (SOURCE TEXT)','text','Enter a verified passage from your edition',true)}{field('CHAPTER / PAGE','chapter','EDITION, CHAPTER, PAGE')}{field('CONTEXT & SOURCE','context','Record surrounding context and source details',true)}{field('TAGS','tags','Separate with commas')}</>}
 {kind==='scene'&&<>{select('SOURCE FILM','movieId',opts(db.movies,'SELECT A FILM'))}{field('SCENE TITLE','title','e.g. A street in the rain')}{field('TIMECODE','timecode','00:34:20')}{field('SCENE DESCRIPTION','description','People, movement, composition, light and colour',true)}<div className="form-row">{field('MOOD / ATMOSPHERE','mood','e.g. Restrained / Regret')}{select('RIGHTS STATUS','rights',['UNVERIFIED','PUBLIC DOMAIN / EXPIRED','LICENSED','RESEARCH REFERENCE ONLY','NOT CLEARED FOR USE'].map(x=>({value:x,label:x})))}</div>{field('SOURCE URL','source','Licensed source URL or reference note')}{field('TAGS','tags','Separate with commas')}</>}
 {kind==='link'&&<>{select('TEXT FRAGMENTS','excerptId',opts(db.excerpts,'SELECT A PASSAGE'))}{select('FILM SCENES','sceneId',opts(db.scenes,'SELECT A SCENE'))}{select('CONNECTION TYPE','relation',['THEMATIC','EMOTIONAL','VISUAL MOTIF','CONCEPTUAL TENSION','CONTRAST','NARRATIVE'].map(x=>({value:x,label:x})))}{field('WHY DO THESE TWO CONNECT?','reason','Explain your reasoning beyond shared keywords.',true)}</>}
 {kind==='project'&&<>{field('PROJECT TITLE','title','e.g. The One Who Waits, The One Who Leaves')}{field('CENTRAL THEME','theme','Waiting / Time / Solitude')}{field('CREATIVE CONCEPT','concept','What do you want this film to express?',true)}{field('NARRATION / TEXT','narration','Draft narration and record quotation sources',true)}{field('STORYBOARD & EDIT PLAN','shots','Shot order, image, sound and rhythm',true)}</>}
 {kind==='idea'&&<>{field('CREATIVE THEME','theme','Enter a theme') }<div className="idea-tip">This creates a project where you can bring in passages and scenes, explain why they connect, and shape the voiceover and storyboard.</div></>}
 </div><div className="modal-foot"><button className="text-btn" onClick={onClose}>CANCEL</button><button className="primary-btn" onClick={submit}><Sparkles size={15}/>{kind==='idea'?'CREATE PROJECT':'SAVE RECORD'}</button></div></div></div>
}
export default App
