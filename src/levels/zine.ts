/**
 * The Zine — "experimental Poetry", a web recreation of the zine I made for
 * my modern poetry class. The ASCII mascots come from 東方AA纏メ処 (modified
 * for the zine — see Works Cited). The scanned Hagiwara Kyōjirō poem from
 * the print zine is cited rather than reproduced.
 */
import { tr, headingText } from '../i18n';
import { Router } from '../router';
import { makeArticleLevel } from './article';

// the zine's recurring mascot, waving the reader in (始まるよ！ = "here we go!")
const AA_HELLO = String.raw`      ＿＿＿
   ´>    ｀ヽ、
 _,.'-=[＞＜]=.,_
  ヽi <ﾚﾉλﾉ)ﾚ〉'
  ﾉﾚ§ﾟ ヮﾟﾉ iゝ        始まるよ！
  ｀k'_.〉｀=' !つ
    i_ﾉ'i!￣i!>、
   ~'i,ﾝ T,ﾝ"~`;

// tea time (ここすき！ = "love this part!")
const AA_TEA = String.raw`   ＜´  ＼
   /!＞＜!ヽ
   ' -―-  ヽ         ＿＿＿＿＿＿＿＿
 ＜ ノﾉ 从从 i） ＞   ／
   ﾉﾉ i ﾟ ヮﾟﾉ!!   ＜  ここすき！
   （つ旦 O         ＼＿＿＿＿＿＿＿＿
    と_＿)_)   旦~旦~旦~旦~ 旦~旦~旦~旦~`;

// goodbye (またね！ = "see you!")
const AA_BYE = String.raw`   ＜´  ＼        ☆
   /!＞＜!ヽ     ／
   ' -―-  ヽ
 ＜ ノﾉ 从从 i） ＞
   ﾉﾉ i ＾ヮﾟﾉ!!    ＜またね！
   < i つ且⊂
    く/_/__|〉
      し'ﾉ`;

// "Stars" — the space between the asterisks IS the poem
const STARS_BOX = String.raw`*    *    *    *    *    *    *    *    *    *    *    *    *
*                                                           *
*                                                           *
*                                                           *
*                                                           *
*    some space created for you to imagine the actual       *
*    distance                                               *
*                                                           *
*                                                           *
*                                                           *
*                                                           *
*                                                           *
*                                                           *
*    *    *    *    *    *    *    *    *    *    *    *    *`;

// "Behavior Tree During the COVID-19 Pandemic" — the tree, re-typeset for the web
const BEHAVIOR_TREE = String.raw`(?)
 ├─ (→) ─ Is sleepy? ────────► Go to bed.
 │
 ├─ (→) ─ Is hungry? ────────► (~?) ─┬─ Order food for delivery.
 │                                   ├─ Cook instant noodles.
 │                                   └─ Cook some real food.
 │
 ├─ (→) ─ Have any assignments? ─► (~?) ─┬─ (→) ─┬─ Pick an assignment to finish.
 │                                     │       └─ Finish the picked assignment.
 │                                     └─ Play some games while being guilty
 │                                        of not doing the assignments.
 │
 └─ Philosophical meditation and chores.`;

// Reserve whole monospace columns for Chinese labels so the surrounding
// ASCII borders and tree branches line up across different fallback fonts.
function diagramLabel(text: string, columns: number): string {
  return `<span class="diagram-label" style="--columns:${columns}ch">${text}</span>`;
}

const STARS_BOX_ZH = STARS_BOX
  .replace(/^\* +some space.*$/m, `*    ${diagramLabel('留一点空白，供你想象', 55)}*`)
  .replace(/^\* +distance.*$/m, `*    ${diagramLabel('真正的距离', 55)}*`);

const BEHAVIOR_TREE_ZH = `(?)
 ├─ (→) ─ ${diagramLabel('困了吗？', 10)} ───► 去睡觉。
 │
 ├─ (→) ─ ${diagramLabel('饿了吗？', 10)} ───► (~?) ─┬─ 点外卖。
 │                              ├─ 煮泡面。
 │                              └─ 正经做顿饭。
 │
 ├─ (→) ─ ${diagramLabel('有作业吗？', 10)} ───► (~?) ─┬─ (→) ─┬─ 挑一份作业。
 │                              │       └─ 做完这份作业。
 │                              └─ 一边为没写作业内疚，
 │                                 一边打游戏。
 │
 └─ 哲学沉思，做家务。`;

export function makeZineLevel(router: Router) {
  return makeArticleLevel(router, 'zine', 'THE ZINE', (inner) => {
    inner.innerHTML = `
      <h1>${headingText('experimental Poetry')}</h1>
      <p class="abstract">${tr(`A zine for my modern poetry class — structural beauty, scientific diagrams,
        and ASCII art, recreated for the web.`, `这是我为现代诗课制作的小册子。结构之美、科学图解与 ASCII 字符画，在这里以网页的形式重新相遇。`)}</p>
      <div class="rule"></div>

      <div class="zine-paper">
        <div class="zine-cover-title">${tr(`experimental<br>Poetry`, `实验<br>诗`)}</div>
        <div class="zine-byline">${tr(`by Yunhao Luo`, `作者：Yunhao Luo`)}</div>
        <pre class="aa">${tr(AA_HELLO, AA_HELLO.replace('始まるよ！', '开始啦！'))}</pre>
        <div class="zine-credit">${tr(`© 2026 Yunhao Luo · text &amp; layout licensed
          <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a>.
          ASCII mascots adapted from 東方AA纏メ処 (see Works Cited).`, `© 2026 Yunhao Luo · 文字与排版采用 <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a> 许可协议。ASCII 吉祥物改编自東方AA纏メ処（见引用来源）。`)}</div>
      </div>

      <div class="zine-paper">
        <h2>${headingText('Intro')}</h2>
        <p>${tr(`Welcome to my world of <b>Experimental Poetry</b>.`, `欢迎来到我的<b>实验诗</b>世界。`)}</p>
        <p>${tr(`Let’s explore the boundaries of modern poetry in this bizarre world of structural beauty,
          scientific diagrams, and ASCII art generated by computer programs!`, `在这个由结构之美、科学图解和计算机生成的 ASCII 字符画交织而成的奇妙世界里，一起探探现代诗的边界吧！`)}</p>
      </div>

      <div class="zine-paper">
        <div class="zine-part">${tr(`RANDOM POEMS`, `诗几首`)}</div>

        <h2>${headingText('Sweet Dreamer')}</h2>
        <p>${tr(`I would bring stars into your dream<br>
          and pray that you can survive the Ultimate Meteor Shower!`, `我想把星星带进你的梦里<br>然后祈祷你能躲过这场终极流星雨！`)}</p>
        <p>${tr(`It’s a joke.<br>
          I would rather sit alongside you.<br>
          We would watch the showering stars together, overnight.<br>
          It shall be a sweet dream.`, `开玩笑的。<br>我更想坐在你身旁，<br>陪你看一整夜的星落如雨。<br>那一定是个好梦。`)}</p>
        <p class="zine-note">${tr(`(In the original print layout, a full-page ASCII meteor shower rains
          between the stanzas as a girl watches from a bench.)`, `（纸本的两节诗之间，整整一页 ASCII 流星雨倾泻而下。一个女孩坐在长椅上，抬头望着。）`)}</p>
      </div>

      <div class="zine-paper">
        <h2>${headingText('Compress the World!')}</h2>
        <p>${tr(`Once a world was blessed<br>
          by the fire of unrest,<br>
          and then it was compressed<br>
          by a CPU thread!`, `从前有个世界，<br>蒙不安之火赐福，<br>转眼就被一条 CPU 线程<br>压了个结结实实！`)}</p>
        <p>${tr(`The demon from a higher dimension<br>
          played this poor world for his satisfaction.<br>
          He smashed everything into pieces.`, `来自高维的恶魔<br>拿这可怜的世界取乐。<br>他把万物砸得粉碎。`)}</p>
        <p class="zine-indent1">${tr(`He mapped the pieces into random symbols.`, `他把碎片映射成随机的符号。`)}</p>
        <p class="zine-indent2">${tr(`He dyed the symbols with pale pigments.`, `他用浅淡的颜料给符号染色。`)}</p>
        <p>${tr(`And he glued them together,<br>
          pretending that everything is untouched.<br>
          “Isn’t it beautiful?” he asked.<br>
          Yet no reply came as time passed.<br>
          Because those pitiful creatures`, `再把它们一一粘好，<br>装作一切都完好如初。<br>“美不美？”他问。<br>时间流逝，无人应答。<br>因为那些可怜的生灵`)}</p>
        <p class="zine-indent1">${tr(`in the once kindled world`, `在那曾燃起火光的世界里`)}</p>
        <p>${tr(`had become`, `早已化作`)}</p>
        <div class="zine-broken">${tr(`BROKEN`, `支离`)}</div>
        <p class="zine-indent2">${tr(`pieces`, `破碎`)}</p>
        <p class="zine-indent1">${tr(`of`, `的`)}</p>
        <p class="zine-indent2">${tr(`symbols`, `符号`)}</p>
        <p class="zine-indent1">${tr(`that will never echo a word.`, `再也应不出一个字。`)}</p>
        <p class="zine-note">${tr(`(The print zine compresses a bonfire scene into a wall of dyed symbols
          between the stanzas — a world smashed to ASCII.)`, `（纸本在两节诗之间，把一幅篝火图压成了一堵彩色符号墙。整个世界碎成了 ASCII 字符。）`)}</p>
      </div>

      <div class="zine-paper">
        <h2>${headingText('Stars')}</h2>
        <p>${tr(`Gazing into deep space filled with shining stars,<br>
          we realized that those distant celestial bodies<br>
          are probably`, `凝望缀满星光的深空，<br>我们意识到，那些遥远的天体<br>离我们大概有`)}</p>
        <pre class="zine-mono">${tr(STARS_BOX, STARS_BOX_ZH)}</pre>
        <p>${tr(`millions of light years away.`, `几百万光年。`)}</p>
        <p>${tr(`The immense universe belittles our pitiful civilization<br>
          which is now troubled by some tiny viruses<br>
          on the scale of nanometers.`, `浩瀚的宇宙映得我们可怜的文明如此渺小，<br>而此刻，困扰这文明的<br>是几种小到只有纳米尺度的病毒。`)}</p>
        <p>${tr(`But it’s hard to create a space for you to imagine something small.<br>
          Therefore, I leave no space here till the very end of this page:`, `可是，要留出一片空白供你想象微小，实在太难。<br>所以从这里到这一页的尽头，我不留一丝空白。`)}</p>
        <div class="zine-void" role="img" aria-label="${tr(`a page of solid black — no space at all`, `整页漆黑，不留一丝空白`)}"></div>
      </div>

      <div class="zine-paper">
        <h2>${headingText('Behavior Tree During the COVID-19 Pandemic')}</h2>
        <p>${tr(`Let’s play a game:`, `来玩个游戏吧。`)}</p>
        <ol class="zine-rules">
          <li>${tr(`A circle is a “node.” Arrows linking nodes represent the relationship between nodes.
              An arrow points from a “parent node” to a “child node.”`, `圆圈代表“节点”。连接节点的箭头表示节点之间的关系，由“父节点”指向“子节点”。`)}</li>
          <li>${tr(`“?” means “try all child nodes; return true once a child has returned true, or return
              false if all child nodes have returned false.”`, `“?”表示选择器（Selector）节点。依次尝试子节点，一旦有子节点返回真，就返回真。若所有子节点都返回假，则返回假。`)}</li>
          <li>${tr(`“→” means “try all child nodes; return false once a child has returned false, or return
              true if all child nodes have returned true.”`, `“→”表示序列（Sequence）节点。依次尝试子节点，一旦有子节点返回假，就返回假。若所有子节点都返回真，则返回真。`)}</li>
          <li>${tr(`A question returns true or false based on your answer to it. An action always returns true.`, `问题根据你的回答返回真或假。动作总是返回真。`)}</li>
          <li>${tr(`~ means try child nodes in random order; otherwise child nodes are tried from left to right
              in order. The return rule is specified by “?” or “→” in the node.`, `“~”表示随机尝试子节点，否则按从左到右的顺序尝试。返回值仍由节点中的“?”或“→”决定。`)}</li>
        </ol>
        <p>${tr(`Start from the “?” at the top of this “tree” and follow the rules above to figure out my
           daily life in this pandemic.`, `从这棵“树”顶端的“?”出发，按上面的规则走一遍，看看疫情期间我每天都在干些什么。`)}</p>
        <pre class="zine-mono">${tr(BEHAVIOR_TREE, BEHAVIOR_TREE_ZH)}</pre>
      </div>

      <div class="zine-paper">
        <div class="zine-part">${tr(`POETRY COMMENTS`, `诗评`)}</div>
        <p class="zine-note">${tr(`The print zine reproduces Hagiwara Kyōjirō’s “Untitled” (1920s) here — a typeset whirl of
          arrows, bars and scattered stanzas, from William O. Gardner’s <em>Advertising Tower</em>
          (see Works Cited). The commentary below responds to it.`, `纸本在这里收录了萩原恭次郎 20 世纪 20 年代的《无题》。箭头、横线和散落的诗节在纸上旋成一团。原诗引自 William O. Gardner 的《广告塔》（见引用来源）。下面是我的读后感。`)}</p>
        <p>${tr(`This poem is very visually striking. It reminds me of the game books I read when I was a
          little child. In the game books, you choose an action and follow its arrow to get to the next
          scene. It was fun spending the whole afternoon playing with them.`, `这首诗在视觉上很有冲击力，让我想起小时候读过的游戏书。选一个动作，顺着箭头走，就到了下一个场景。那时我能兴致勃勃地玩上整整一个下午。`)}</p>
        <p>${tr(`Aside from the general impression, the content is so uncanny that I can barely tell what is
          going on. Nevertheless, there are consecutive actions accompanied by intimate depictions of
          thought. It feels like an action film with a voice-over commenting on the protagonists’
          thoughts. The three stanzas are also likely told from different protagonists’ points of view.`, `抛开第一印象，诗的内容诡异得让我几乎摸不着头脑。可一连串动作之间，又穿插着极细腻的心理描写。读起来像在看一部动作片，画外音一路讲述着主角的心事。三个诗节或许还分别出自不同主角的视角。`)}</p>
        <p>${tr(`More interestingly, my friend thinks the protagonists are cars, and the poem depicts a car
          accident with explosions and flames. Now I cannot shake this vivid impression. What do
          you think about this?`, `更有意思的是，我的朋友觉得，主角其实是几辆汽车，诗里写的是一场伴着爆炸和火光的车祸。现在这个画面在我脑海里挥之不去。你觉得呢？`)}</p>
        <p>${tr(`Undoubtedly, Hagiwara Kyōjirō was a huge fan of Dadaism. He also shared his friend Hagiwara
          Sakutarō’s taste for surrealism. Moreover, his clever use of typesetting techniques turned his
          poems into abstract Dadaist paintings. It is hard to imagine that his poems date from the
          1920s; they look like modern creations generated by computer programs. Considering that the
          Turing machine, one of the foundations of modern computing, was introduced in 1936, Kyōjirō
          was far ahead of his time!`, `萩原恭次郎无疑是达达主义的忠实拥趸。他和好友萩原朔太郎一样，也偏爱超现实主义。他巧用排版，把诗变成了一幅幅抽象的达达主义画作。很难想象这些诗写于 20 世纪 20 年代，看起来竟像今天用计算机程序生成的作品。要知道，现代计算的基石之一图灵机，直到 1936 年才被提出。恭次郎走在了时代前面！`)}</p>
        <pre class="aa">${tr(AA_TEA, AA_TEA.replace('ここすき！', '喜欢这里！'))}</pre>
      </div>

      <div class="zine-paper">
        <h2>${headingText('Postscript')}</h2>
        <p>${tr(`Creating poems with special structures, tree diagrams, and ASCII art for this zine has eaten
          away a huge chunk of my time. But it was so enjoyable that I even forgot to sleep. I probably
          spent more time adjusting the ASCII art than writing words, since I consider these
          cute illustrations the rhymes of my poetry as well!`, `为了这本小册子，我写结构奇特的诗、画树形图、做 ASCII 字符画，花掉了大把时间。可实在太好玩，有时连睡觉都忘了。调整字符画花的时间，恐怕比写字还多。毕竟在我眼里，这些可爱的插图也是诗的韵脚！`)}</p>
        <p>${tr(`I’m not content with this short zine, and I should and will write more. This course has been
          interesting and has encouraged me to explore the world of modern poetry. Thank you!`, `这薄薄的一册还没让我过足瘾。我该多写些，也一定会再写。这门课很有意思，鼓励我走进现代诗的世界，继续探索。谢谢！`)}</p>
        <pre class="aa">${tr(AA_BYE, AA_BYE.replace('またね！', '再见啦！'))}</pre>
      </div>

      <div class="zine-paper">
        <h2>${headingText('Works Cited')}</h2>
        <p class="zine-cite">${tr(`アスキーアート (multiple, modified for this zine). 東方AA纏メ処,
          <a href="http://touhouaamatome.jougennotuki.com/" target="_blank" rel="noopener">touhouaamatome.jougennotuki.com</a>.`, `ASCII 字符画（多幅，为本诗集改编），取自東方AA纏メ処，<a href="http://touhouaamatome.jougennotuki.com/" target="_blank" rel="noopener">touhouaamatome.jougennotuki.com</a>。`)}</p>
        <p class="zine-cite">${tr(`Hagiwara, Kyōjirō. “Untitled.” <em>Advertising Tower: Japanese Modernism and
          Modernity in the 1920s</em>, by William O. Gardner, Harvard Univ. Press, 2006, p. 247.`, `萩原恭次郎：《无题》，载 William O. Gardner 著<em>《广告塔：20 世纪 20 年代日本的现代主义与现代性》</em>，哈佛大学出版社，2006 年，第 247 页。`)}</p>
      </div>
    `;
  });
}
