// Historien om Fimbulnatt: kapitler som låses opp av fremgang, bakgrunn for hver overlevende, bossenes fortellinger og sluttord.
// Alt er ren data: ui.js viser den i loggboken (fane «Historie») og på slutt-skjermen.
const cnt = o => Object.keys(o || {}).length;
const st = m => m.stats || {}, lg = m => m.log || {};
const boss = id => m => !!(lg(m).bosses || {})[id];
const seen = id => m => !!(lg(m).stages || {})[id];

export const CHAPTERS = [
  { id: 'c0', title: 'Fimbulwinter', hint: 'Always open.', test: () => true,
    text: 'Before the ships came, the elders spoke of three winters with no summer between them. They called it Fimbulwinter, and said it would return when the world forgot how to hold itself together. Now the sky is black above a planet with no name in any atlas. Someone has activated teleporters across the land, and something waits beyond them. You are not the first to wake here, and you will not be the last.' },
  { id: 'c1', title: 'The Landing', hint: 'Play your first run.', test: (s, m) => (s.runs || 0) >= 1,
    text: 'The pod punched through the cloud layer without slowing down. You remember only the sound and the smell of hot metal, then the cold. The equipment worked. The radio said nothing. Outside lay a plain where stone arches held up the sky, and the first shadows were approaching: beetles, spirits, and things that had waited long enough to grow hungry.' },
  { id: 'c2', title: 'The Teleporter', hint: 'Complete a teleporter event.', test: (s) => (s.tpDone || 0) >= 1,
    text: 'The teleporters were not built by anyone still here. They are older than the halls, older than winter. When you charge them, the planet listens. It answers with everything it has, and when it falls silent again, the way is open. You will never learn who built them, only that they always point downward.' },
  { id: 'c3', title: 'The Ravens', hint: 'Complete 5 stages in total.', test: (s) => (s.stages || 0) >= 5,
    text: 'On the fifth stage, two ravens followed you all day. They perched on the stones and watched you fight, and when you moved on, they flew ahead. Some say Odin sent them to count those who refused to give up. Others say they just like carrion. You decided to believe the first explanation.' },
  { id: 'c4', title: 'The Guardians', hint: 'Defeat 3 different bosses.', test: (s, m) => cnt(lg(m).bosses) >= 3,
    text: 'Every stage has one who wakes when the teleporter is charged. Once, they were guardians, appointed to keep something down. Now they cling only to what they remember. Three lie behind you, and none died quietly. There are many more, and they all have the same stare: they do not look at you, but through you, toward what you are heading for.' },
  { id: 'c5', title: 'The Wolf in Chains', hint: 'Defeat Fenrir.', test: boss('fenrir'),
    text: 'Fenrir was chained to await the end. His chain, Gleipnir, was forged from the sound of a cat\'s footfall, a woman\'s beard, and a mountain\'s roots. Someone has struggled against it for so long that only iron remains around his neck. When you defeated him, he did not fall. He lay down, and for the first time in a thousand winters, closed his eyes.' },
  { id: 'c6', title: 'The Fire in the South', hint: 'Defeat Surtr.', test: boss('surtr'),
    text: 'Surtr lives in the south, where the fire has never died. They say he will come with a flaming sword on the day the world ends. You met him before that day, and it made him angry. As the embers sank into black stone, you heard that they were not extinguished. They were only waiting.' },
  { id: 'c7', title: 'The Queen of Helheim', hint: 'Defeat Hel.', test: boss('hel'),
    text: 'Hel is half alive and half dead. She rules those who did not die in battle, and says none of them will go home. She greeted you with a smile, one half pale and the other rotten. After the battle, she said one thing: winter is not the end, but a lid on something pounding from below. Then she fell, and the silence that followed was worse than the screams.' },
  { id: 'c8', title: 'The Gnawed Root', hint: 'Defeat Nidhogg.', test: boss('nidhogg'),
    text: 'Beneath the world tree lies a dragon gnawing at its roots. It has done so since before time had a name. When you felled it, an avalanche of leaves fell from the sky, and far above, the tree began to glow again. It was not victory. It was only a breath.' },
  { id: 'c9', title: 'The Hall Beneath the Ice', hint: 'Complete 20 stages in total.', test: (s) => (s.stages || 0) >= 20,
    text: 'Deep below, behind a cold door you do not remember opening, you found a hall where time stood still. The chairs were empty, and the tables were set for a feast that never began. Above the door was a rune you could not read, yet understood all the same: Whoever comes here has lost something.' },
  { id: 'c10', title: 'The Moon', hint: 'Win a run.', test: (s) => (s.wins || 0) >= 1,
    text: 'Commencement is not a place. It is an ending pretending to be a beginning. Mithrix, the one who calls himself king, waited on a stone plain beneath a black sky. He thought he had defeated a survivor. He was wrong, for a winter was waiting for him, and it was more patient than any king.' },
  { id: 'c11', title: 'The King Who Fell', hint: 'Win on Monsoon.', test: (s) => ((s.winsDiff || {}).monsoon || 0) >= 1,
    text: 'Monsoon means everything goes wrong at once. Still, you made it all the way to the moon, and still, he fell. Afterward, you sat on the stone for a long time, listening to the silence. Some will say winter is over. You know better. It has only been delayed, and now it knows your name.' },
  { id: 'c12', title: 'Echoes from the Hidden Realms', hint: 'Visit Niflheim, Valhall, or Yggdrasil\'s Roots.', test: (s, m) => ['niflheim', 'valhall', 'yggdrasil'].some(id => seen(id)(m)),
    text: 'Beyond ordinary stages lie realms absent from every map. The mist before the world took shape. The hall where the fallen celebrate. The roots that hold everything up. You passed through them as a guest, and all three remembered you afterward. None of them were empty.' },
  { id: 'c13', title: 'The Last Night', hint: 'Win 5 runs.', test: (s) => (s.wins || 0) >= 5,
    text: 'The fifth time you stood on the moon, it no longer felt like a place. It was a changing of the guard. You nodded to Mithrix, and he nodded back, like two workers who both know how it ends. Then you fought, and you won. Still, it was not the end, just one more night brought to a close.' },
  { id: 'c14', title: 'After the Winter', hint: 'Win with 17 different survivors.', test: (s) => cnt(s.heroWins) >= 17,
    text: 'When the last of them had won, they lay down at the same time, each on their own stage: a soldier, a huntress, a robot, a nun, a captain without a ship. The stars came out. Above them, the sky split open, and light in every color poured from the crack like a bridge. They say Fimbulwinter ends with a summer. That day, it was true.' },
  { id: 'c15', title: 'When All Burns', hint: 'Win on Ragnarok.', test: (s) => ((s.winsDiff || {}).ragnarok || 0) >= 1,
    text: 'Ragnarok is not a difficulty for those who want an easy time. It was a night when nothing was held back, when the hordes never ended and the sky had no room for more wings. Still, you stood on the stone when the light came. This time, the wolf did not take the sun. Some say it was because you gave it nothing to take.' },
];

// Bakgrunn for hver overlevende. Låses opp når du har spilt én runde med dem.
export const HERO_BIO = {
  commando: 'Commando was the army\'s best paratrooper, and the last to leave the plane. He jumped because no one else would, and survived because he never stops aiming. He speaks little, but always checks that everyone is accounted for.',
  huntress: 'Huntress grew up in the mountains, where only the fastest eat. She followed a herd of reindeer across a glacier and ended up in another world. Now she hunts something bigger, and she has no intention of going home without its hide.',
  bandit: 'Bandit always stole only what no one would miss. Then he stole one time too many, and now he\'s here. He smiles before every fight, and never returns to the same room twice.',
  mult: 'MUL-T was built to lift crates. Then it was sold, rebuilt, and forgotten. It has no plans for revenge, but it has an idea of what a crate can be used for.',
  engi: 'Engineer builds what he needs when he needs it. He\'s never been afraid of the dark, only of running out of parts. When he shouts that something is ready, everyone should keep clear.',
  arti: 'Artificer was trapped in a time rift for twelve years. By the time she emerged, she had learned to bend fire and frost from the air. She no longer remembers why she was sent there, only that it was important.',
  merc: 'Mercenary fights for whoever pays. This time, no one is paying, yet he fights anyway. He says time is the only opponent worth striking, and the sword merely helps him hit it.',
  rex: 'REX is a thinking plant in a walking machine. It sacrifices itself to heal those around it, knowing it won\'t last. It does it anyway, because roots understand that everything is connected.',
  loader: 'Loader cleared wreckage in a wasteland. When the wreckage came alive, she was the only one who could fight back. Her winch can take more than anyone asks of it, and so can she.',
  acrid: 'Acrid was bred to be a weapon, then forgotten when the experiment failed. He withstands disease, and spreads it. He doesn\'t trust anyone with clean clothes.',
  captain: 'Captain lost her ship above this planet. Now she stands in its shadow and calls for air support from something that no longer exists. It still comes, every time.',
  adventurer: 'Pathfinder has opened more graves than she can count, and the one time she closed one again, she was pursued for a year. She says she\'s searching for the world\'s oldest artifact. Really, she\'s searching for a way out.',
  operative: 'Shadow was told not to come back until the job was done. She no longer knows what the job was. She just does it, every night, and no one has seen her show her face since.',
  chaos: 'Blast was expelled from three armies for the same reason: her plans worked, but no one survived them. She\'s never had a better idea than making more noise than the enemy.',
  redcoat: 'Redcoat got her revolver from a man she won\'t talk about. She has six shots and never more. She uses them as if each one were the last, and so far she\'s been right.',
  corsair: 'Corsair was captain of a frigate that no longer exists. Now she fires a flintlock and laughs at anything that moves. She claims the sea has merely moved, and that she\'ll find it soon.',
  nun: 'Sister left the monastery the night the lights refused to come on. She no longer prays to anyone, but she still lights candles. And they do not burn for those who believe in darkness.',
};

// Sluttord på seiersskjermen: velges etter overlevende.
export const HERO_END = {
  commando: 'Commando checked that everyone was accounted for. He was the only one left, and he checked anyway.',
  huntress: 'Huntress draped the buckskin over her shoulders and walked toward the light. She was no longer hunting; she was following.',
  bandit: 'Bandit stole one more thing: the silence after the last shot. He took it with him.',
  mult: 'MUL-T lifted the last crate and set it down. For the first time, it wasn\'t used to crush anything.',
  engi: 'Engineer built a small bench from the wreckage and sat down. It was done, for now.',
  arti: 'Artificer opened her hand, and a small flame remained in it. She let it burn.',
  merc: 'Mercenary laid his sword on the stone. Time passed, and he let it.',
  rex: 'REX planted its roots in the moon\'s dust. Nothing grew, but it waited.',
  loader: 'Loader hooked her winch onto a stone and leaned against it. It held.',
  acrid: 'Acrid lay down in the clean air and breathed for the first time without spreading anything.',
  captain: 'Captain looked up. Somewhere up there was her ship, and she was sure it was looking down.',
  adventurer: 'Pathfinder found the way out. She closed the door behind her, and this time it stayed shut.',
  operative: 'Shadow pulled off her hood. No one saw her face, but one of the ravens landed on her shoulder.',
  chaos: 'Blast had one rocket left. She saved it, for the first time ever.',
  redcoat: 'Redcoat counted her bullets. Five left. She smiled, and that wasn\'t a bad sign.',
  corsair: 'Corsair raised her pistol to the sky and laughed. The sea was up there, and she had found it.',
  nun: 'Sister lit one more candle. It burned white, and for the first time, it set nothing alight.',
};

// Kort bakgrunn for monstre og bosser i loggboken.
export const LORE = {
  queen: 'Beetle Queen broods in the teleporter chamber. She tolerates no one near her eggs.',
  titan: 'Stone Titan is a guardian carved from rock, and it has stood watch since before anyone can remember.',
  vagrant: 'Storm Vagrant is a thinking mass of electrical energy. It found a shape and kept it.',
  grove: 'Grovetender is a forest spirit that has forgotten what it guards. It guards it anyway.',
  scav: 'Scrap Scavenger carries everything it finds. Whatever doesn\'t fit is hammered until it does.',
  wyrm: 'Magma Wyrm makes its home in the lava. It appears where the heat is greatest.',
  mithrix: 'Mithrix calls himself king of the moon. He is not the first, and he thought he would be the last.',
  fenrir: 'Fenrir, the wolf of the ancient sagas, broke his chain before his time had come. He is looking for someone to help him with the rest.',
  surtr: 'Surtr is the fire jötunn of Muspelheim. He bears the sword that will burn the world, and he is in no hurry.',
  nidhogg: 'Nidhogg gnaws at the roots of Yggdrasil. It spits rot and flies low.',
  hel: 'Hel is queen of the dead. She calls her own, and they come, always in a horde.',
  draugr: 'Draugr is an old Viking who never left the battlefield. He still carries his axe.',
  troll: 'The Frost Troll has lived in the mountain longer than the mountain has had a name. It throws stones when annoyed.',
};

export const unlockedChapters = m => CHAPTERS.filter(c => { try { return c.test(st(m), m); } catch (e) { return false; } });
