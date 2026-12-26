/** What became of everyone, told from the decisions in the save. */

import { GameSaveData, Language, SceneBackgroundType } from '../types/game';
import { chapter1Done } from './storyKit';
import { companyOf, personalEnding, renownRank } from '../engine/company';
import { eventCount } from './worldEvents';
import { pastFate } from './storyBackgrounds';
import { EndingId } from './storyFinale';

export const ENDINGS: Record<EndingId, { icon: string; en: string; th: string; hintEn: string; hintTh: string; background: SceneBackgroundType }> = {
  sky: { icon: '🌟', en: 'A New Star', th: 'ดาวดวงใหม่', hintEn: 'Keep both of its pieces, and learn what it is', hintTh: 'รักษาชิ้นส่วนไว้ให้ครบทั้งสอง และรู้ให้ได้ว่ามันคืออะไร', background: 'dawn_valley' },
  dawn: { icon: '🌅', en: 'Dawn Without Magic', th: 'รุ่งอรุณไร้มนตรา', hintEn: 'End it, whatever it costs the world', hintTh: 'จบมันลง ไม่ว่าโลกต้องแลกด้วยอะไร', background: 'dawn_valley' },
  warden: { icon: '🕯️', en: 'The One Who Stayed', th: 'ผู้ที่อยู่ต่อ', hintEn: 'It only ever asked for one thing', hintTh: 'มันขอเพียงอย่างเดียวมาตลอด', background: 'starwell' },
  oath: { icon: '🪵', en: 'The Forty-First Notch', th: 'รอยบากที่สี่สิบเอ็ด', hintEn: 'Agree with the old man\'s sum', hintTh: 'เห็นด้วยกับเลขของชายชรา', background: 'elder_hall' },
  power: { icon: '👁️', en: 'The New God', th: 'เทพองค์ใหม่', hintEn: 'Be hungrier than a star', hintTh: 'จงหิวยิ่งกว่าดวงดาว', background: 'void_throne' },
  void: { icon: '🕳️', en: 'The Open Door', th: 'ประตูที่เปิดออก', hintEn: 'Keep a promise made in the citadel', hintTh: 'รักษาสัญญาที่ให้ไว้ในปราการ', background: 'void_throne' }
};

export interface Slide { title: string; text: string; speaker?: string; icon: string }

const COMPANION_FATES: Record<string, { good: [string, string]; far: [string, string] }> = {
  aria: { good: ['Aria raises her old commander\'s torn banner over a new school for shield-bearers. The first lesson is how to walk away from a wall alive.', 'อาเรียชูธงขาดของผู้บัญชาการเก่าเหนือโรงเรียนสอนนักรบโล่แห่งใหม่ บทเรียนแรกคือวิธีเดินออกจากแนวรบอย่างมีชีวิต'], far: ['Aria rides south without saying goodbye. The shield she leaves at the gate is spotless.', 'อาเรียขี่ม้าลงใต้โดยไม่ร่ำลา โล่ที่เธอทิ้งไว้ตรงประตูสะอาดไร้รอยเปื้อน'] },
  kael: { good: ['Kael publishes everything he saw. The Silver Spires invite him back; he sends them a very polite refusal, and stays near you.', 'เคลตีพิมพ์ทุกอย่างที่เขาเห็น หอคอยเงินเชิญเขากลับ เขาตอบปฏิเสธอย่างสุภาพยิ่ง แล้วอยู่ใกล้ๆ คุณต่อไป'], far: ['Kael takes his notes and leaves one page behind for you: a list of the questions you never asked him.', 'เคลหอบบันทึกของเขาจากไป ทิ้งไว้ให้คุณหนึ่งหน้า เป็นรายการคำถามที่คุณไม่เคยถามเขา'] },
  mira: { good: ['Mira opens an orphanage. Officially nobody knows where the money comes from. The rich of three cities have their suspicions.', 'มิร่าเปิดบ้านเด็กกำพร้า ไม่มีใครรู้อย่างเป็นทางการว่าเงินมาจากไหน แต่เศรษฐีในสามเมืองเริ่มสงสัย'], far: ['Mira is gone in the morning, and so is your coin purse. This time she does not give it back.', 'มิร่าหายไปในตอนเช้า ถุงเงินของคุณก็หายไปด้วย ครั้งนี้เธอไม่เอามาคืน'] },
  tomas: { good: ['Tomas maps the whole of Aetherwood, and marks the ravine with a small drawing of a wagon and two stick figures.', 'โทมัสทำแผนที่ป่าเอเธอร์วู้ดจนครบ และวาดเกวียนเล็กๆ กับคนก้างปลาสองคนไว้ตรงหุบเหว'], far: ['Tomas goes back to scouting alone. He checks every ravine twice.', 'โทมัสกลับไปลาดตระเวนคนเดียว เขาตรวจทุกหุบเหวสองรอบ'] },
  boran: { good: ['Boran goes home to his kin at last. The letter he sends back is mostly tear stains and a recipe for stew.', 'ในที่สุดโบรานก็กลับบ้านไปหาญาติพี่น้อง จดหมายที่เขาส่งมามีแต่รอยน้ำตากับสูตรสตู'], far: ['Boran prays for you every evening. He says that he has never prayed so hard for anyone.', 'โบรานสวดภาวนาให้คุณทุกเย็น เขาบอกว่าไม่เคยต้องสวดหนักขนาดนี้เพื่อใครมาก่อน'] },
  lyra: { good: ['Lyra tears up her pact on the ledge where the drakes nest. It snows upward for an hour.', 'ไลราฉีกพันธสัญญาทิ้งบนชะง่อนผาที่เหล่าเดรคทำรัง หิมะโปรยขึ้นฟ้าอยู่หนึ่งชั่วโมงเต็ม'], far: ['Lyra pulls her hat down over her eyes and walks north until the snow covers her tracks.', 'ไลราดึงหมวกลงปิดตา แล้วเดินขึ้นเหนือจนหิมะกลบรอยเท้า'] },
  eldor: { good: ['Eldor turns his broken hourglass on its side and declares himself retired. He naps in your garden.', 'เอลดอร์วางนาฬิกาทรายที่แตกตะแคงไว้ แล้วประกาศว่าเกษียณ เขางีบอยู่ในสวนของคุณ'], far: ['"I foresaw this too," says Eldor, and he sounds sorry about it.', '"ข้าเห็นเรื่องนี้ล่วงหน้าเช่นกัน" เอลดอร์กล่าว และน้ำเสียงเขาฟังดูเสียใจ'] },
  grok: { good: ['Grok keeps eleven rescued wolves, one harpy with a single wing, and a very quiet troll.', 'กร็อกเลี้ยงหมาป่าที่ช่วยมาสิบเอ็ดตัว ฮาร์ปีปีกเดียวหนึ่งตัว และโทรลล์เงียบขรึมอีกหนึ่งตน'], far: ['Grok goes back to the woods. The animals there have better manners, he says.', 'กร็อกกลับเข้าป่า เขาบอกว่าสัตว์ที่นั่นมีมารยาทดีกว่า'] },
  roland: { good: ['Roland hangs a lamp on every landing of the old stair, so that nobody walks there in the dark again.', 'โรแลนด์แขวนตะเกียงไว้ทุกชานพักของบันไดเก่า เพื่อไม่ให้ใครต้องเดินที่นั่นในความมืดอีก'], far: ['Roland leaves his torch burning at the crossroads and takes the road without a sign.', 'โรแลนด์ปักคบเพลิงที่ยังลุกอยู่ไว้ตรงทางแยก แล้วเลือกเส้นทางที่ไม่มีป้าย'] }
};

/** Told instead of the usual fate once their own story has been finished. */
const STORY_FATES: Record<string, [string, string]> = {
  aria_home: ['There are sixty recruits in the yard at Black Hollow, and none of them can hold a shield properly. Aria is having the best year of her life.', 'ที่ลานฝึกแบล็คฮอลโลว์มีทหารใหม่หกสิบคน ไม่มีใครถือโล่เป็นสักคน อาเรียกำลังมีปีที่ดีที่สุดในชีวิต'],
  aria_rest: ['Aria keeps ducks. She drills them. They are the best ducks in the valley, and she sleeps eight hours every night.', 'อาเรียเลี้ยงเป็ด เธอฝึกแถวให้พวกมัน เป็นเป็ดที่ดีที่สุดในหุบเขา และเธอนอนแปดชั่วโมงทุกคืน'],
  kael_burn: ['Kael teaches at a school with no towers. On the first day he burns a page in front of the class, and then asks what they had for breakfast.', 'เคลสอนอยู่ในโรงเรียนที่ไม่มีหอคอย วันแรกเขาเผากระดาษหนึ่งหน้าต่อหน้านักเรียน แล้วถามว่าเช้านี้กินอะไรกันมา'],
  kael_finish: ['Every clear night Kael goes up the hill and answers a question. He will not say who is asking. He says that they are getting better at it.', 'ทุกคืนที่ฟ้าใส เคลขึ้นไปบนเนินเพื่อตอบคำถาม เขาไม่ยอมบอกว่าใครถาม บอกแค่ว่าฝ่ายนั้นถามเก่งขึ้นเรื่อยๆ'],
  mira_pendant: ['Mira opens a locksmith\'s shop. There is a tin pendant in the window, and it is the only thing in there that is not for sale.', 'มิร่าเปิดร้านทำกุญแจ ในตู้โชว์มีจี้ดีบุกหนึ่งอัน เป็นของชิ้นเดียวในร้านที่ไม่ขาย'],
  mira_vault: ['There is a big house in the south with a ridiculous number of beds. Mira sleeps on the roof. Nineteen people have learned to climb up and join her.', 'ทางใต้มีบ้านหลังใหญ่ที่มีเตียงเยอะจนน่าขำ มิร่านอนบนหลังคา และมีสิบเก้าคนที่หัดปีนขึ้นไปนอนด้วย'],
  tomas_spare: ['Nobody cuts wood in Whispering Grove. Tomas walks there in the evenings with something large and grey a little way behind him.', 'ไม่มีใครตัดไม้ในป่ากระซิบอีก ตอนเย็นโทมัสเดินเล่นที่นั่น โดยมีบางอย่างตัวใหญ่สีเทาเดินตามอยู่ห่างๆ'],
  tomas_slay: ['Seven families set an extra place for Tomas, one for each evening of the week. He has got a little fat. He whistles while he washes up.', 'เจ็ดครอบครัวจัดที่นั่งเพิ่มไว้ให้โทมัส วันละบ้านครบทั้งสัปดาห์ เขาอ้วนขึ้นนิดหน่อย และผิวปากระหว่างล้างจาน'],
  boran_forgive: ['The hearth under the mountain has not gone out since. Boran sits by it with two cups, and both of them are always empty by morning.', 'เตาไฟใต้ภูเขาไม่เคยดับอีกเลย โบรานนั่งอยู่ข้างมันพร้อมแก้วสองใบ และตอนเช้าแก้วว่างทั้งคู่ทุกครั้ง'],
  boran_hammer: ['Boran builds shrines along the roads, one a year. He argues with his hammer the whole time. Every one of them stays lit.', 'โบรานสร้างศาลหินริมทางปีละหลัง เถียงกับค้อนไปตลอดงาน และเทียนในศาลทุกหลังไม่เคยดับ'],
  lyra_share: ['Lyra is the mayor. Nobody remembers voting for her. The village has never been so well, or so insulted.', 'ไลราเป็นนายกหมู่บ้าน ไม่มีใครจำได้ว่าเลือกเธอตอนไหน หมู่บ้านไม่เคยสุขภาพดีขนาดนี้ และไม่เคยถูกด่าบ่อยขนาดนี้'],
  lyra_keep: ['Winter comes on time now, and leaves when it is told to. On the longest night a very small blizzard goes from door to door, and it knocks.', 'ฤดูหนาวมาตรงเวลาแล้ว และจากไปเมื่อถูกสั่ง ในคืนที่ยาวที่สุดของปี พายุหิมะลูกจิ๋วเดินไปทีละบ้าน และมันเคาะประตู'],
  eldor_mend: ['Now and then you have the odd feeling that today went better than it should have. Eldor always looks tired on those days, and very pleased.', 'นานๆ ทีคุณจะรู้สึกแปลกๆ ว่าวันนี้ราบรื่นกว่าที่ควรเป็น วันแบบนั้นเอลดอร์มักดูเหนื่อย และพอใจมาก'],
  eldor_let: ['Eldor keeps a diary for the first time. Every page begins with the same two words: "Goodness me!"', 'เอลดอร์เขียนบันทึกประจำวันเป็นครั้งแรกในชีวิต ทุกหน้าขึ้นต้นเหมือนกันหมด "โอ้โห!"'],
  grok_cub: ['The pig is called Loaf. It weighs more than Grok does. It still sleeps in the helmet, or at least it tries to.', 'หมูชื่อ ขนมปัง ตอนนี้มันหนักกว่ากร็อกแล้ว และยังนอนในหมวกเกราะ อย่างน้อยมันก็พยายาม'],
  grok_tusk: ['Young half-orcs come from far away to ask Grok which half they are. He shows them the tusk, and tells them: "Both."', 'ลูกครึ่งออร์ครุ่นเยาว์เดินทางมาจากแดนไกลเพื่อถามกร็อกว่าตัวเองเป็นครึ่งไหน เขาชูเขี้ยวให้ดู แล้วตอบว่า "ทั้งสอง"'],
  roland_map: ['Roland\'s map is in every inn in the valley. In one corner there are two signatures, and a drawing of a torch marked "spare".', 'แผนที่ของโรแลนด์แขวนอยู่ในโรงเตี๊ยมทุกแห่งของหุบเขา ที่มุมหนึ่งมีลายเซ็นสองชื่อ และรูปคบเพลิงที่เขียนกำกับว่า "อันสำรอง"'],
  roland_beacon: ['The underground river is a road again. Boatmen wave at the third beacon as they pass, and somebody always waves back.', 'แม่น้ำใต้ดินกลับมาเป็นเส้นทางอีกครั้ง คนเรือโบกมือให้ประภาคารดวงที่สามเวลาผ่าน และมีคนโบกตอบเสมอ']
};

export function epilogueSlides(s: GameSaveData, id: EndingId, language: Language): Slide[] {
  const th = language === 'th';
  const f = (name: string) => !!s.storyFlags[name];
  const slides: Slide[] = [];
  const add = (icon: string, title: [string, string], text: [string, string], speaker?: string) =>
    slides.push({ icon, title: title[th ? 1 : 0], text: text[th ? 1 : 0], speaker });
  const isLost = id === 'void' || id === 'power';

  // The village
  const saved = Number(s.storyFlags.villagersSaved ?? 0);
  if (id === 'void') add('🏘️', ['Eldermoor', 'เอลเดอร์มัวร์'], ['The lanterns are still lit in every window. There is no one behind them, and no one to put them out.', 'ตะเกียงยังสว่างอยู่ทุกหน้าต่าง ไม่มีใครอยู่ข้างหลังมัน และไม่มีใครคอยดับมัน']);
  else if (id === 'power') add('🏘️', ['Eldermoor', 'เอลเดอร์มัวร์'], ['They build you a temple on top of the well. They are very careful to smile.', 'พวกเขาสร้างวิหารให้คุณบนปากบ่อน้ำ พวกเขาระวังที่จะยิ้มอยู่เสมอ']);
  else if (f('sixLost')) add('🏘️', ['Eldermoor', 'เอลเดอร์มัวร์'], ['Six houses stand empty by the well. The village plants an apple tree in front of each.', 'บ้านหกหลังริมบ่อน้ำว่างเปล่า หมู่บ้านปลูกต้นแอปเปิลไว้หน้าบ้านหลังละต้น']);
  else if (f('evacuated') || f('sixSaved')) add('🏘️', ['Eldermoor', 'เอลเดอร์มัวร์'], ['Everyone comes home, including the chickens. They still argue about whose is whose.', 'ทุกคนกลับบ้านครบ รวมทั้งไก่ด้วย และยังเถียงกันไม่จบว่าตัวไหนเป็นของใคร']);
  else add('🏘️', ['Eldermoor', 'เอลเดอร์มัวร์'], ['You did not stop to warn them. Eleven people walked into the light that morning. Their names are read out first every year.', 'คุณไม่ได้หยุดเตือนพวกเขา เช้าวันนั้นมีสิบเอ็ดคนเดินเข้าไปในแสง ชื่อของพวกเขาถูกอ่านเป็นลำดับแรกทุกปี']);

  if (chapter1Done(s) && !isLost) {
    if (saved >= 3) add('🧺', ['The Three from the Grove', 'สามคนจากลานผลึก'], ['One marries, one opens a bakery, one never stops talking about you.', 'คนหนึ่งแต่งงาน คนหนึ่งเปิดร้านขนมปัง อีกคนไม่เคยหยุดเล่าเรื่องของคุณ']);
    else if (saved === 2) add('🧺', ['Else\'s Oven', 'เตาอบของเอลเซ'], [f('carriedElse') ? 'Her husband lights her oven every morning. He told the children that a stranger carried her into the sunlight.' : 'Her husband lights her oven every morning and bakes nothing.', f('carriedElse') ? 'สามีของเธอจุดเตาอบทุกเช้า เขาเล่าให้ลูกๆ ฟังว่ามีคนแปลกหน้าอุ้มเธอออกไปหาแสงแดด' : 'สามีของเธอจุดเตาอบทุกเช้า แต่ไม่ได้อบอะไรเลย']);
    else if (saved === 1) add('🧺', ['The One Who Came Home', 'คนเดียวที่ได้กลับบ้าน'], ['She thanks you every year, on the same day. She never looks you in the eye when she does it.', 'เธอมาขอบคุณคุณทุกปีในวันเดียวกัน และไม่เคยสบตาคุณเลย']);
  }

  // Elder Oakhaven
  if (id === 'oath') add('🪵', ['Elder Oakhaven', 'ผู้เฒ่าโอ๊คฮาเวน'], ['He dies in his sleep that winter, smiling. You take the staff from his hand before anyone else comes in.', 'เขาหลับตายในฤดูหนาวนั้นพร้อมรอยยิ้ม คุณหยิบไม้เท้าออกจากมือเขาก่อนที่ใครจะเข้ามา'], 'Elder Oakhaven');
  else if (f('elderDied')) add('🪵', ['Elder Oakhaven', 'ผู้เฒ่าโอ๊คฮาเวน'], f('ledgerBurned')
    ? ['They bury him as a hero. You stand at the back and say nothing, and you will say nothing for the rest of your life.', 'พวกเขาฝังเขาอย่างวีรบุรุษ คุณยืนอยู่ท้ายแถวและไม่พูดอะไร และจะไม่พูดไปตลอดชีวิต']
    : f('honouredElder') ? ['His grave has no title on it, only his name. Somebody leaves an apple there now and then.', 'หลุมศพของเขาไม่มียศใดๆ มีเพียงชื่อ บางครั้งมีคนเอาแอปเปิลมาวางไว้'] : ['Nobody asks where he is buried. You are the only one who knows.', 'ไม่มีใครถามว่าเขาถูกฝังที่ไหน มีเพียงคุณที่รู้'], 'Elder Oakhaven');
  else if (f('elderYielded') && !isLost) add('🪵', ['Elder Oakhaven', 'ผู้เฒ่าโอ๊คฮาเวน'], f('cutTheRoots') && !f('elderFacedVillage')
    ? ['Without the roots he ages forty years in a month. He spends that month carving forty small wooden birds.', 'เมื่อไม่มีรากไม้ เขาแก่ลงสี่สิบปีในหนึ่งเดือน เขาใช้เดือนนั้นแกะนกไม้ตัวเล็กๆ สี่สิบตัว']
    : f('elderFacedVillage')
    ? ['The village argues for three days about what to do with him. In the end they give him a spade, and he digs forty graves by himself, with a proper stone for each.', 'หมู่บ้านถกเถียงกันสามวันว่าจะทำอย่างไรกับเขา สุดท้ายพวกเขายื่นพลั่วให้ และเขาขุดหลุมศพสี่สิบหลุมด้วยตัวเอง พร้อมป้ายหินทุกหลุม']
    : ['He goes from door to door and tells each family himself. Some of them let him in.', 'เขาเดินไปเคาะประตูทีละบ้าน บอกทุกครอบครัวด้วยตัวเอง บางบ้านยอมให้เขาเข้าไป'], 'Elder Oakhaven');

  // People met along the way
  if (!isLost) {
    if (f('savedBarnaby')) add('📦', ['Barnaby', 'บาร์นาบี'], ['The shop now has two floors and a sign with your face on it. The nose is wrong. He is very proud of it.', 'ร้านมีสองชั้นแล้ว และมีป้ายรูปหน้าคุณ จมูกไม่เหมือนเลย แต่เขาภูมิใจกับมันมาก'], 'Barnaby');
    else if (f('barnabyCrateLost') && !f('hasBarnabyCargo')) add('📦', ['Barnaby', 'บาร์นาบี'], ['The shop closed before midsummer. He sells apples from a barrow two towns over.', 'ร้านปิดตัวก่อนถึงกลางฤดูร้อน เขาเข็นรถขายแอปเปิลอยู่ห่างไปสองเมือง'], 'Barnaby');
    if (f('wroteLinna')) add('🚪', ['Marta and Linna', 'มาร์ธากับลินนา'], id === 'sky' ? ['Marta sets out two bowls on clear nights and eats on the doorstep. One of the forty small stars, she says, stays up later than the others.', 'คืนที่ฟ้าใส มาร์ธาวางชามสองใบแล้วนั่งกินข้าวหน้าประตู นางบอกว่าในดาวดวงเล็กสี่สิบดวง มีอยู่ดวงหนึ่งที่นอนดึกกว่าดวงอื่น'] : ['The name is still on the doorframe. Children learning to read practise on it, so half of Eldermoor writes its L like you do.', 'ชื่อนั้นยังอยู่บนวงกบประตู เด็กที่หัดอ่านหนังสือใช้มันฝึกอ่าน คนครึ่งหมู่บ้านจึงเขียนตัว ล เหมือนลายมือคุณ']);
    else if (f('villageKnows')) add('🚪', ['Marta and Linna', 'มาร์ธากับลินนา'], ['Marta heard the fortieth name read out, and walked home, and took the second bowl out of the cupboard.', 'มาร์ธาได้ยินชื่อที่สี่สิบ นางเดินกลับบ้าน แล้วหยิบชามใบที่สองออกมาจากตู้']);
    else if (f('toldLinna')) add('🚪', ['Marta', 'มาร์ธา'], ['She has never remembered what you told her. She has never forgotten that you stayed until morning.', 'นางไม่เคยจำได้ว่าคุณเล่าอะไรให้ฟัง แต่นางไม่เคยลืมว่าคุณอยู่เป็นเพื่อนจนเช้า']);
    else if (f('liedLinna')) add('🚪', ['Marta', 'มาร์ธา'], ['She keeps a spare room that she cannot explain. She has never let it. The bed is always made.', 'บ้านนางมีห้องว่างอยู่ห้องหนึ่งที่นางอธิบายไม่ได้ว่ามีไว้ทำไม นางไม่เคยให้ใครเช่า และเตียงในห้องปูตึงอยู่เสมอ']);
    if (f('abandonedTomas')) add('🏹', ['Tomas', 'โทมัส'], ['He walks with a stick now. He teaches children to shout for help properly, so that it carries.', 'เขาต้องใช้ไม้เท้าเดิน เขาสอนเด็กๆ ให้ตะโกนขอความช่วยเหลืออย่างถูกวิธี ให้เสียงดังไปได้ไกล'], 'Tomas');
    if (f('wardenFreed')) add('⚔️', ['Corin of the Well', 'โครินแห่งบ่อน้ำ'], ['He sees it end, as he had asked. The empty armour is found on the top step, facing the sunrise.', 'เขาได้เห็นมันจบลงอย่างที่ขอไว้ ชุดเกราะว่างเปล่าถูกพบบนขั้นบันไดสูงสุด หันหน้าไปทางพระอาทิตย์ขึ้น'], 'The Hollow Warden');
    if (f('malakorFree')) add('☠️', ['Malakor', 'มาลาคอร์'], ['A thin man comes to the graveyard once a year with a girl\'s ribbon. Nobody asks his name, and he teaches the village children to read.', 'ชายผอมคนหนึ่งมาที่สุสานปีละครั้งพร้อมริบบิ้นเด็กผู้หญิง ไม่มีใครถามชื่อเขา และเขาสอนเด็กในหมู่บ้านอ่านหนังสือ'], 'Malakor');
    else if (f('malakorJailed')) add('☠️', ['Malakor', 'มาลาคอร์'], ['At his trial he says one sentence: "Ask them who Ysolde was." It takes the court a year, but they do.', 'ในศาลเขาพูดเพียงประโยคเดียว "ถามพวกเขาสิว่าอิโซลเดอคือใคร" ศาลใช้เวลาหนึ่งปี แต่พวกเขาก็ถาม'], 'Malakor');
    if (f('struckVillagers')) add('🩹', ['Bruises', 'รอยช้ำ'], ['A few neighbours still rub their jaws when they see you. They say thank you, from a distance.', 'เพื่อนบ้านสองสามคนยังลูบกรามเมื่อเห็นคุณ พวกเขากล่าวขอบคุณ จากระยะไกล']);
    if (f('drakeFriend')) add('🐉', ['The Drake of Ironpeak', 'เดรคแห่งไอรอนพีค'], f('drakeOath')
      ? ['The egg hatches. Each winter there is a fish on your doorstep, frozen solid.', 'ไข่ฟักแล้ว ทุกฤดูหนาวจะมีปลาแช่แข็งวางอยู่หน้าประตูบ้านคุณ']
      : ['The egg hatches. A very small, very cold shape has been seen stealing washing in Eldermoor.', 'ไข่ฟักแล้ว มีคนเห็นเงาตัวเล็กจิ๋วและเย็นเฉียบมาขโมยผ้าที่ตากไว้ในเอลเดอร์มัวร์']);
    if (f('golemHoldsDoor')) add('🗿', ['The Runegolem', 'โกเลมศิลา'], ['It is still holding the door. Birds have nested on its head, and it has learned to keep very still for them.', 'มันยังค้ำประตูอยู่ นกมาทำรังบนหัวมัน และมันเรียนรู้ที่จะอยู่นิ่งๆ เพื่อพวกนก']);
    if (f('sparedCultists')) add('🕯️', ['The Youngest Cultist', 'สาวกที่อายุน้อยที่สุด'], ['She opens an inn by the pass. The sign reads "Nobody Is Chosen Here". The soup is excellent.', 'เธอเปิดโรงเตี๊ยมริมช่องเขา ป้ายเขียนว่า "ที่นี่ไม่มีใครถูกเลือก" ซุปอร่อยมาก']);
    else if (f('killedCultists')) add('🕯️', ['The Eclipse Cult', 'ลัทธิสุริยคราส'], ['Someone brings their knives back to their families. Most of them turn out to have had a brother or a sister in the ledger.', 'มีคนนำมีดของพวกเขาไปคืนครอบครัว ปรากฏว่าส่วนใหญ่เคยมีพี่หรือน้องอยู่ในสมุดบัญชีเล่มนั้น']);
    if (f('trollFed') || f('trollSpared')) add('🌉', ['The Troll at the Bridge', 'โทรลล์แห่งสะพาน'], ['He runs a toll bridge now. The price is one boar, or a polite good evening.', 'ตอนนี้มันเก็บค่าผ่านสะพาน ราคาคือหมูป่าหนึ่งตัว หรือคำทักทายสวัสดีตอนค่ำอย่างสุภาพ']);
    if (f('lichAtRest')) add('💍', ['Mal\'Zul', 'มัลซูล'], ['Two rings lie side by side in the empty crypt. The basilisk sleeps around them and wakes for nobody.', 'แหวนสองวงวางเคียงกันในสุสานว่างเปล่า บาซิลิสก์นอนขดล้อมมันไว้ และไม่ตื่นขึ้นมาเพื่อใคร']);
    else if (f('lichBargain')) add('💀', ['Mal\'Zul', 'มัลซูล'], ['He writes to you now and then to ask how the year he bought is getting on. You have started to answer.', 'เขาเขียนจดหมายมาเป็นครั้งคราว ถามว่าหนึ่งปีที่เขาซื้อไปเป็นอย่างไรบ้าง คุณเริ่มเขียนตอบแล้ว'], 'Mal\'Zul');
    if (f('sealVillage')) add('⛲', ['The Blue Fountain', 'น้ำพุสีคราม'], ['It is a dry stone bowl now. Birds use it when it rains. Nobody has filled it in, so that somebody will always ask why it is there.', 'ตอนนี้มันเป็นแค่อ่างหินแห้งๆ นกมาเล่นน้ำตอนฝนตก ไม่มีใครถมมันทิ้ง เพื่อให้มีคนถามเสมอว่ามันมีไว้ทำไม']);
    else if (f('sealSyndicate')) add('🚰', ['The Tap', 'ก๊อก'], ['One day the brass tap runs dry. The Baron sends a man to ask you why. You send the man back with a single glass tube, empty, and washed.', 'วันหนึ่งก๊อกทองเหลืองก็แห้ง บารอนส่งคนมาถามคุณว่าทำไม คุณส่งเขากลับไปพร้อมหลอดแก้วหนึ่งหลอด ว่างเปล่า และล้างสะอาดแล้ว']);
    if (f('corinTomb') && f('wardenFreed')) add('⚰️', ['The Twelfth Coffin', 'โลงที่สิบสอง'], ['Corin\'s armour is laid in the place that had been kept for him. Valdis shuts the lid herself. It took four hundred years, and it fits.', 'เกราะของโครินถูกวางลงในที่ที่เตรียมไว้ให้เขา วัลดิสปิดฝาโลงด้วยตัวเอง ใช้เวลาไปสี่ร้อยปี และมันพอดี']);
    if (f('bellsOnDoors')) add('🔔', ['Six Bells', 'กระดิ่งหกใบ'], ['They never took them down. When one rings at night now, it is only somebody coming home late, and the whole street knows about it.', 'พวกเขาไม่เคยปลดมันลง ตอนนี้ถ้ามันดังตอนกลางคืน ก็แค่มีใครกลับบ้านดึก และคนทั้งถนนก็รู้กันหมด']);
    if (f('malakorBook')) add('📓', ['A Notebook', 'สมุดบันทึกเล่มหนึ่ง'], ['You give Ysolde\'s book to the school. It is the only one the children fight over. They all know that she was afraid of geese.', 'คุณยกสมุดของอิโซลเดอให้โรงเรียน เป็นเล่มเดียวที่เด็กๆ แย่งกันอ่าน ทุกคนรู้ว่านางกลัวห่าน']);
    if (f('sharedShard')) add('🌲', ['Aetherwood', 'ป่าเอเธอร์วู้ด'], ['The wolves are only wolves again. The pine you planted is the tallest tree in the forest.', 'หมาป่ากลับมาเป็นแค่หมาป่า ต้นสนที่คุณปลูกสูงที่สุดในป่า']);
    else if (f('crackedGrove')) add('🌲', ['Aetherwood', 'ป่าเอเธอร์วู้ด'], ['The clearing stays grey. Nothing grows there, and nothing sings.', 'ลานผลึกยังคงเป็นสีเทา ไม่มีอะไรงอกที่นั่น และไม่มีอะไรขับขาน']);
  }

  // Factions
  const { guild = 0, outlaws = 0 } = s.reputation;
  if (!isLost && guild >= 30 && guild >= outlaws) add('🛡️', ['The Adventurers Guild', 'กิลด์นักผจญภัย'], ['Valdis hangs your first contract on the wall, next to a list of rules that you broke.', 'วัลดิสแขวนสัญญาจ้างฉบับแรกของคุณไว้บนผนัง ข้างรายการกฎที่คุณเคยแหก'], 'Guildmaster Valdis');
  else if (!isLost && outlaws >= 30) add('🗡️', ['The Black Hollow Syndicate', 'สมาคมเงามืด'], ['The Baron sends a bottle each year with no note. You have never dared to drink one.', 'บารอนส่งเหล้ามาให้ปีละขวดโดยไม่มีจดหมาย คุณไม่เคยกล้าดื่มเลยสักขวด'], 'The Whispering Baron');

  // The world that went on by itself
  const solved = eventCount(s, 'won', 'mixed'), byRivals = eventCount(s, 'rivals'), nobody = eventCount(s, 'ignored', 'lost');
  if (!isLost && solved + byRivals + nobody > 0) add('🗞️', ['Everything Else That Happened', 'เรื่องอื่นๆ ที่เกิดขึ้น'],
    [`In the ${s.realm?.day ?? 1} days you spent here, ${solved} troubles ended because of you, ${byRivals} because of the Silver Five, and ${nobody} because nobody came.`,
      `ตลอด ${s.realm?.day ?? 1} วันที่คุณอยู่ที่นี่ มี ${solved} เรื่องจบลงเพราะคุณ ${byRivals} เรื่องเพราะคณะดาบเงิน และ ${nobody} เรื่องเพราะไม่มีใครมา`]);
  if (!isLost && f('rivalsAllied')) add('🥈', ['Seren of the Silver Five', 'เซเรนแห่งคณะดาบเงิน'], ['She sends you a map every year with half of it coloured in. You colour the other half and send it back.', 'ทุกปีเธอส่งแผนที่ที่ระบายสีไว้ครึ่งหนึ่งมาให้ คุณระบายอีกครึ่งแล้วส่งกลับไป']);
  else if (!isLost && f('rivalsBeaten')) add('🥈', ['Seren of the Silver Five', 'เซเรนแห่งคณะดาบเงิน'], ['She tells everyone that she let you win. She is still practising.', 'เธอบอกทุกคนว่าเธอยอมให้คุณชนะ แต่เธอยังซ้อมอยู่ทุกวัน']);
  if (!isLost && f('pimLost')) add('🪁', ['Pim', 'พิม'], ['The kite hangs in the chapel. On windy days it moves.', 'ว่าวแขวนอยู่ในโบสถ์ วันที่ลมแรง มันยังขยับ']);
  else if (!isLost && f('pimSafe')) add('🪁', ['Pim', 'พิม'], ['She is seven now, and has a wolf. Nobody has dared to bring it up.', 'ตอนนี้เธอเจ็ดขวบและมีหมาป่าหนึ่งตัว ยังไม่มีใครกล้าพูดเรื่องนี้']);

  // The life before this one
  const past = pastFate(s);
  if (!isLost && past) add('🧭', past.title, past.text);

  // Why the hero came
  if (!isLost) {
    if (f('motive_sibling')) add('🎀', ['Your Sister', 'น้องสาวของคุณ'], id === 'sky' ? ['The last light to rise was a small one. It circled you once, the way she used to run around you, and went.', 'แสงดวงสุดท้ายที่ลอยขึ้นเป็นดวงเล็กๆ มันวนรอบตัวคุณหนึ่งรอบ เหมือนที่เธอเคยวิ่งวนรอบคุณ แล้วก็ไป']
      : id === 'oath' ? ['You keep her line in the ledger covered with your thumb whenever you open it.', 'ทุกครั้งที่เปิดสมุดบัญชี คุณจะเอานิ้วโป้งปิดบรรทัดของเธอไว้'] : ['You put up a stone with her name on it, by the pines, where there is a view. You visit less than you mean to and more than you admit.', 'คุณตั้งป้ายหินสลักชื่อเธอไว้ข้างดงสน ตรงที่วิวสวย คุณไปเยี่ยมน้อยกว่าที่ตั้งใจ และบ่อยกว่าที่ยอมรับ']);
    if (f('motive_debt')) add('📕', ['The Debt', 'หนี้ก้อนนั้น'], f('debtPaid') ? ['Paid. You keep the receipt in a frame.', 'จ่ายแล้ว คุณใส่กรอบใบเสร็จไว้'] : f('owesBaron') ? ['One day a tall man sits down across from you, which he never does, and says: "About that favour."', 'วันหนึ่งชายตัวสูงนั่งลงตรงข้ามคุณ ซึ่งเขาไม่เคยทำ แล้วพูดว่า "เรื่องงานชิ้นนั้น"'] : ['They stopped asking. You still sit facing the door.', 'พวกเขาเลิกทวงแล้ว แต่คุณยังนั่งหันหน้าเข้าหาประตูเสมอ']);
    if (f('motive_oath')) add('🕯️', ['The Promise', 'คำสัญญา'], f('oathCarved') ? ['You go home. You tell their mother exactly what it says on the wall, and she asks you to say it again.', 'คุณกลับบ้าน บอกแม่ของเขาว่าบนกำแพงเขียนว่าอะไร แล้วเธอขอให้คุณพูดอีกครั้ง'] : ['You go home. It is harder than the well.', 'คุณกลับบ้าน มันยากกว่าลงบ่อน้ำเสียอีก']);
    if (f('motive_fame')) add('👑', ['The Song', 'บทเพลง'], byRivals > solved ? ['There is a song. It is about the Silver Five. You are in the third verse, as "a stranger".', 'มีเพลงจริงๆ แต่เป็นเพลงของคณะดาบเงิน คุณอยู่ในท่อนที่สาม ในชื่อ "คนแปลกหน้า"'] : ['There are eleven songs. In nine of them you are taller.', 'มีเพลงถึงสิบเอ็ดเพลง ในเก้าเพลงนั้นคุณตัวสูงกว่าความจริง']);
  }

  // Companions
  [...s.party, ...s.waitingCompanions].forEach(c => {
    const fate = COMPANION_FATES[c.id];
    if (!fate) return;
    const name: [string, string] = [c.name, c.name];
    if (id === 'void') return;
    if (id === 'power') add(c.portrait, name, ['You called them friends once. They are the only ones who did not kneel, so you sent them away. You think.', 'คุณเคยเรียกพวกเขาว่าเพื่อน มีเพียงพวกเขาที่ไม่ยอมคุกเข่า คุณจึงส่งพวกเขาไปให้พ้น คุณคิดว่าอย่างนั้นนะ'], c.name);
    else if (id === 'warden' && c.relationship >= 50) add(c.portrait, name, [`${fate.good[0]} The basket on the rope is ${c.name}'s idea.`, `${fate.good[1]} เรื่องตะกร้าหย่อนลงบ่อก็เป็นความคิดของ ${c.name}`], c.name);
    else add(c.portrait, name, STORY_FATES[`${c.id}_${personalEnding(c)}`] || (c.relationship >= 35 && id !== 'oath' ? fate.good : fate.far), c.name);
  });
  const company = companyOf(s);
  if (id !== 'void' && id !== 'power') {
    if (f('minersFound')) add('🔦', ['The Eight Miners', 'คนงานเหมืองแปดคน'], Number(s.storyFlags.minersFound) >= 8 ? ['All eight of them come to the inn every year on the same night. They always order nine drinks.', 'ทั้งแปดคนมาที่โรงเตี๊ยมทุกปีในคืนเดียวกัน และสั่งเหล้าเก้าแก้วเสมอ'] : [`${s.storyFlags.minersFound} of the eight came home. The others have their names over the mine, where the light falls on them first.`, `กลับบ้านได้ ${s.storyFlags.minersFound} จากแปดคน ชื่อของคนที่เหลืออยู่เหนือปากเหมือง ตรงที่แสงแรกส่องถึง`], 'Roland');
    if (f('eldorTold')) add('⏳', ['What Eldor Said', 'สิ่งที่เอลดอร์บอก'], ['On the last night you remember what he told you by the well: how it ends. He was wrong about nearly all of it. He is overjoyed.', 'คืนสุดท้าย คุณนึกออกว่าเขาบอกอะไรไว้ที่ข้างบ่อน้ำ ว่ามันจบอย่างไร เขาทายผิดเกือบหมด และเขาดีใจมาก'], 'Eldor');
    company.away.forEach(c => add('🎒', [c.name, c.name], ['You heard news of them once, from a carter. They were well. They asked whether you were.', 'คุณได้ข่าวเขาครั้งหนึ่งจากคนขับเกวียน เขาสบายดี และเขาถามว่าคุณสบายดีไหม'], c.name));
    if (renownRank(s) >= 2) add(company.crest, company.name ? [company.name, company.name] : ['The Company', 'คณะของคุณ'], renownRank(s) >= 4
      ? ['There is a waiting list. The first question on the form is Grok\'s: "You friend?" The second is Aria\'s, and it is eleven pages long.', 'ตอนนี้มีรายชื่อคนรอเข้าคณะ คำถามแรกในใบสมัครสั้นมาก "เป็นเพื่อนกันไหม" ส่วนคำถามที่สองยาวสิบเอ็ดหน้า']
      : ['The sign hangs over the long table at the inn. Now and then somebody young sits down under it and does not say why.', 'ป้ายของคณะแขวนอยู่เหนือโต๊ะยาวในโรงเตี๊ยม นานๆ ทีมีคนหนุ่มสาวมานั่งใต้ป้าย และไม่ยอมบอกว่ามาทำไม']);
  }
  // The New God forgets everyone in the same way: say it once.
  return id === 'power' ? slides.filter((slide, i) => slides.findIndex(o => o.text === slide.text) === i) : slides;
}

const GALLERY_KEY = 'aetheria_endings_seen';

export function endingsSeen(): EndingId[] {
  try { return JSON.parse(localStorage.getItem(GALLERY_KEY) || '[]'); } catch { return []; }
}

export function recordEnding(id: EndingId): void {
  try { localStorage.setItem(GALLERY_KEY, JSON.stringify([...new Set([...endingsSeen(), id])])); } catch { /* private mode: the gallery just does not persist */ }
}
