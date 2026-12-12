(function(root){
  "use strict";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeURL=value=>{try {const u=new URL(value);return u.protocol==="https:"?u.href:"";}catch{return "";}};
  // BEGIN GUIDE SEARCH
  const searchIndex={"0":"ティップラン","1":"エギング","2":"プラヅノ・ブランコ仕掛け","3":"プラヅノ・ブランコ仕掛け","4":"タイラバ コマセ・吹き流し","5":"カワハギの胴突き","6":"天ビンのエサ釣り","7":"天ビンのエサ釣り","8":"ジギング","9":"ジギング","10":"ジギング 泳がせ釣り","11":"ジギング","12":"コマセ・吹き流し サビキ釣り","13":"コマセ・吹き流し","14":"テキサスリグ","15":"ジグヘッド・ワーム","16":"底物の胴突き","17":"","18":"","19":"中深場・深海の胴突き","20":"天ビンのエサ釣り","21":"コマセ・吹き流し","22":"底物の胴突き","23":"キャスティング","24":"サビキ釣り","25":"サビキ釣り","26":"キャスティング","27":"","28":"","29":"キャスティング","30":"","31":"ジギング","32":"ジギング キャスティング","33":"泳がせ釣り","34":"泳がせ釣り","35":"ジギング","36":"タイラバ","37":"中深場・深海の胴突き","38":"","39":"","40":"ウキフカセ","41":"","42":"キャスティング","43":"ウキフカセ","44":"底物の胴突き","45":"キャスティング","46":"イカメタル","regional-shirogisu":"シロギスの天ビン","regional-ishimochi":"","regional-gurukun":"サビキ釣り","regional-taman":"ブッコミ・底物釣り","regional-miibai":"","regional-akajin":"泳がせ釣り","regional-gara":"","regional-ojisan":"ジギング","regional-fuefuki":"","regional-saba":"","species-33a43ef89e":"泳がせ釣り","species-7493bac338":"","species-e0e78d64f8":"タイラバ","species-54e26d546a":"","species-cfba75be0d":"キャスティング","species-9a3ae21028":"中深場・深海の胴突き","species-c32c007b94":"","species-37dac69741":"","species-60c33c4e6b":"","species-ed7d27230f":"","species-c7ea313b25":"底物の胴突き","species-a921a6101f":"","species-3738a316d0":"中深場・深海の胴突き","species-33f2b19705":"コマセ・吹き流し","species-4fef83314d":"","species-133137adfd":"","species-b98df808ec":"","species-9c083045b8":"","species-149bd0b60b":"泳がせ釣り","species-0711ce801b":"","species-a0b2f130a0":"泳がせ釣り","species-78c5850e34":"","species-e08f8e1cb2":"","species-fc047e50ac":"コマセ・吹き流し","species-529b1aa53d":"","species-03fa62be33":"","species-ce2d5e226a":"","species-997ab06bc7":"","species-aba43d6bbf":"","species-a04ce6d775":"エギング","species-031f8c4016":"中深場・深海の胴突き","species-0bda82758d":"","species-1e66a26d6a":"コマセ・吹き流し","species-90ddf0f387":"","species-2016ee4598":"ブッコミ・底物釣り","species-421f7f5aec":"","species-759dcc8df2":"キャスティング","species-fe569ce9fb":"","species-7581cd89e4":"","species-b3b1d212dc":"","species-30ee1d1c2d":"","species-07c9cdad7b":"サビキ釣り","species-c975006019":"","species-a742296d61":"ブッコミ・底物釣り","species-60fb6b2e3f":"","species-ba18249cdb":"","species-0a6fe69233":"ブッコミ・底物釣り","species-cbf00744c3":"","species-ef218f0e53":"キャスティング","species-a37b408891":"","species-2e280943bc":"中深場・深海の胴突き","species-ea418d43e6":"ジギング","species-d8a5cce9b3":"サビキ釣り","species-e3e9a2b7ac":"ウキフカセ","species-0ee81b8cff":"ブッコミ・底物釣り","species-482da9a41e":"","species-516374a89c":"中深場・深海の胴突き","species-3f46f17ef0":"底物の胴突き","species-6e90ab73be":"サビキ釣り","species-a9f38f620f":"","species-1110dd49e7":"","species-a6ddc45ed5":"ジギング","species-c0e99f138a":"ジギング","species-610301974f":"","species-692b573850":"ブッコミ・底物釣り","species-4b3ad73b89":"","species-4d6be4e555":"","species-3f9a275340":"","species-932590449b":"","species-69afd310ea":"","species-3e22241197":"タコテンヤ","species-cc896fcdc2":"キャスティング","species-e24578dd75":"","species-3ac0427c63":"泳がせ釣り","species-c52a7b7eb0":"エギング","species-2099da888c":"泳がせ釣り","species-24f7372df1":"","species-5ddf62fbf8":"","species-049d6add86":"","species-901339c889":"","species-f90521ba10":"","species-96fcf52d0a":"","species-247d40f9f6":"","species-af29810e25":""};
  // END GUIDE SEARCH
  const searchText=id=>searchIndex[String(id)]||"";
  const requests=new WeakMap();let pending;
  async function catalog(){
    if(!pending)pending=fetch("./data/fishing-guides-v13.json").then(r=>{if(!r.ok)throw Error("guide fetch");return r.json();}).then(d=>{
      if(d.schema_version!==1||!d.fish||!d.profiles||!d.sources)throw Error("guide schema");return d;
    }).catch(e=>{pending=null;throw e;});
    return pending;
  }
  function sourceList(ids,data){return [...new Set(ids)].map(id=>{
    const s=data.sources[id];if(!s||!safeURL(s.url))return "";
    return `<li><a href="${esc(safeURL(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.publisher)}：${esc(s.title)} ↗</a>${s.author?`<small>${esc(s.author)}</small>`:""}<small>${esc(s.scope)} ／ 確認 ${esc(s.checkedAt)}</small></li>`;
  }).join("");}
  function article(method,entry,data){
    const p=data.profiles[method.profile];if(!p)return '<p>この釣法の詳しい解説は未確認です。</p>';
    const gear=method.gear||p.gear;
    return `<article class="guideArticle"><header><span class="guideScope">${esc(p.context)}</span><h4>${esc(p.title)}</h4><p>${esc(method.intro||p.intro)}</p></header>
      ${method.scope!=="direct"?`<p class="guideEvidence">${esc(method.scopeLabel||"同系統の釣りの参考")}。${esc(method.evidence)}</p>`:""}
      ${method.tips?.some(t=>t!==entry.summary)?`<section><h5>${esc(entry.name)}を狙うとき</h5><ul>${method.tips.filter(t=>t!==entry.summary).map(t=>`<li>${esc(t)}</li>`).join("")}</ul></section>`:""}
      <section class="guideSteps"><h5>${method.scope==="unverified"?"釣行前・混獲時の確認":"釣り方の流れ"}</h5><ol>${p.actions.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></section>
      <details class="guideEquipment" open><summary>道具リスト <span class="guideProgress" aria-live="polite">0 / ${gear.length}</span></summary><p class="guideHint">チェックはこの画面の準備用です。数値は記事の条件例。竿の適合重量・糸巻量と、当日の指定に合わせます。</p><fieldset><legend class="sr-only">${esc(p.title)}の準備チェック</legend>${gear.map((g,i)=>`<label><input type="checkbox" data-gear="${i}"><span><b>${esc(g[0])}</b><span>${esc(g[1])}</span></span></label>`).join("")}</fieldset></details>
      <details class="guideSetup" open><summary>${method.scope==="unverified"?"確認の順序":"仕掛けの組み方・接続図"}</summary><figure><button class="guideDiagramZoom" type="button" aria-label="${p.diagram==='review'?'確認図を拡大':'仕掛け図を拡大'}"><img src="./images/rigs-v13/${esc(p.diagram)}.svg" width="360" height="540" alt="${esc(p.diagramAlt)}" loading="lazy"><span>図を拡大 ⤢</span></button><figcaption>${method.scope==="unverified"?"魚種・釣法・道具の確認順。SFFで作図。":"接続順の模式図。長さ・太さ・縮尺は実物と異なります。仕掛け図はSFFで作図。"}</figcaption></figure><ol>${p.setup.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>${p.sources.includes("fg-knot")?`<p><a href="${esc(safeURL(data.sources["fg-knot"].url))}" target="_blank" rel="noopener noreferrer">FGノットの結び方を公式図で確認 ↗</a></p>`:""}</details>
      <div class="guidePitfall"><h5>ここでつまずきやすい</h5><p>${esc(p.pitfall)}</p></div>
      <details class="guideSources"><summary>参考記事と適用範囲</summary><p>${esc(method.evidence)}</p><ul>${sourceList([...(method.sources||[]),...p.sources],data)}</ul><p class="guideHint">本文は参考記事を基にSFFが編集した要約です。記事著者によるSFFの監修・推奨ではありません。</p></details></article>`;
  }
  function render(host,entry,data,onClose,onDiagram){
    host.innerHTML=`<header class="guideHeader"><span class="eyebrow">FISHING GUIDE</span><h3>釣り方・道具・組み方</h3><p>${esc(entry.summary)}</p></header>${entry.caution?`<p class="guideCaution">${esc(entry.caution)}</p>`:""}${entry.methods.length>1?`<label class="guideMethodLabel">釣法を選ぶ<select class="guideMethod">${entry.methods.map((m,i)=>`<option value="${i}">${esc(data.profiles[m.profile]?.title||"参考情報")}</option>`).join("")}</select></label>`:""}<div class="guideBody"></div>${onClose?'<button type="button" class="ghostButton guideClose">魚種画面を閉じる</button>':""}<p class="guideFooter">一般的な釣法の解説です。このマリーナでの航行・釣りの許可を示すものではありません。</p>`;
    const body=host.querySelector('.guideBody');
    const show=i=>{body.innerHTML=article(entry.methods[i],entry,data);const zoom=body.querySelector('.guideDiagramZoom');if(onDiagram)zoom.onclick=()=>onDiagram(zoom.querySelector('img').src,data.profiles[entry.methods[i].profile].title+(data.profiles[entry.methods[i].profile].diagram==='review'?'の確認図':'の仕掛け模式図（非縮尺）'));else zoom.disabled=true;body.querySelectorAll('[data-gear]').forEach(input=>input.addEventListener('change',()=>{const all=body.querySelectorAll('[data-gear]');body.querySelector('.guideProgress').textContent=`${[...all].filter(x=>x.checked).length} / ${all.length}`;}));};
    if(onClose)host.querySelector('.guideClose').onclick=onClose;
    show(0);host.querySelector('.guideMethod')?.addEventListener('change',e=>show(Number(e.target.value)));
  }
  async function mount(host,fish,onClose,onDiagram){
    if(!host)return;const token={};requests.set(host,token);host.innerHTML='<p class="guideLoading" role="status">釣り方ガイドを読み込んでいます…</p>';
    try{const data=await catalog();if(requests.get(host)!==token||!host.isConnected)return;
      const entry=data.fish[String(fish.id)];if(!entry){host.innerHTML='<h3>釣り方ガイド</h3><p>この魚の詳しい釣法は確認中です。別魚種の仕掛けを推奨として転用しません。</p>';return;}render(host,entry,data,onClose,onDiagram);
    }catch{if(requests.get(host)!==token||!host.isConnected)return;host.innerHTML='<h3>釣り方ガイド</h3><p>ガイドを読み込めませんでした。通信を確認して再試行してください。</p><button type="button" class="ghostButton guideRetry">もう一度読み込む</button>';host.querySelector('.guideRetry').onclick=()=>mount(host,fish,onClose,onDiagram);}
  }
  const api={mount,safeURL,searchText};root.SeaborniaFishingGuide=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
