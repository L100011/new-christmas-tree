
(function(){
  var THEMES={
    orig:{name:"星河原色",filter:"none",glow:"#0d1936"},
    pink:{name:"樱花粉",filter:"hue-rotate(115deg) saturate(1.26) brightness(1.04)",glow:"#2a0f26"},
    blue:{name:"极光蓝",filter:"hue-rotate(24deg) saturate(1.30) brightness(1.03)",glow:"#081c3a"},
    purple:{name:"紫晶夜",filter:"hue-rotate(78deg) saturate(1.24) brightness(1.02)",glow:"#1a0e35"},
    gold:{name:"香槟金",filter:"hue-rotate(-148deg) sepia(0.28) saturate(1.36) brightness(1.05)",glow:"#271b08"}
  };
  var v=document.getElementById("v"),gl=document.getElementById("gl"),g1=document.getElementById("g1"),g2=document.getElementById("g2");
  var in1=document.getElementById("in1"),in2=document.getElementById("in2"),curTheme=document.getElementById("curTheme");
  var radios=document.querySelectorAll(".th-radio"),labels=document.querySelectorAll(".t-btn"),selected="orig",blobDone=false;
  var rawSrc=v.getAttribute("src")||"",rawPoster=v.getAttribute("poster")||"";

  // === 提取版补充：媒体已拆分到 assets/，导出前读回 data URI，保证导出的仍是单文件 ===
  function loadAsDataURL(url, cb){
    if(!url || url.indexOf("data:")===0){ return; }
    fetch(url).then(function(r){ return r.blob(); }).then(function(blob){
      var fr = new FileReader();
      fr.onload = function(){ cb(fr.result); };
      fr.readAsDataURL(blob);
    }).catch(function(){ /* file:// 下无法 fetch，导出会回退为相对路径 */ });
  }
  loadAsDataURL(rawSrc, function(d){ rawSrc = d; });
  loadAsDataURL(rawPoster, function(d){ rawPoster = d; });
  var expTip=document.getElementById("expTip");

  function applyTheme(id){
    var t=THEMES[id]||THEMES.orig;
    selected=id;
    var r=document.getElementById("th-"+id);
    if(r)r.checked=true;
    curTheme.textContent="当前："+t.name;
  }
  function applyTexts(){
    var t1=(in1.value||"").trim(),t2=(in2.value||"").trim();
    g1.textContent=t1;g1.style.display=t1?"block":"none";
    g2.textContent=t2;g2.style.display=t2?"block":"none";
  }
  function syncGreeting(){
    var show=v.currentTime>=14.75&&((g1.textContent||"").length>0||(g2.textContent||"").length>0);
    gl.classList.toggle("show",show);
  }
  for(var i=0;i<radios.length;i++){
    radios[i].addEventListener("change",function(){if(this.checked)applyTheme(this.value);});
  }
  for(var j=0;j<labels.length;j++){
    labels[j].addEventListener("click",function(){applyTheme(this.getAttribute("data-id"));});
  }
  in1.addEventListener("input",applyTexts);
  in2.addEventListener("input",applyTexts);
  v.addEventListener("timeupdate",syncGreeting);
  v.addEventListener("seeked",syncGreeting);

  document.getElementById("applyBtn").addEventListener("click",function(){
    applyTheme(selected);
    applyTexts();
    try{localStorage.setItem("xmas_cfg",JSON.stringify({theme:selected,l1:in1.value,l2:in2.value}));}catch(e){}
    v.currentTime=0;
    gl.classList.remove("show");
    var p=v.play();
    if(p&&p.catch)p.catch(function(){});
    expTip.textContent="已应用「"+(THEMES[selected]||THEMES.orig).name+"」与新祝福语";
    expTip.classList.add("show");
  });

  v.addEventListener("error",function(){
    if(blobDone)return;blobDone=true;
    try{
      var s=rawSrc,idx=s.indexOf("base64,");
      if(idx<0)return;
      var bin=atob(s.slice(idx+7)),u8=new Uint8Array(bin.length);
      for(var k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);
      v.src=(window.URL||window.webkitURL).createObjectURL(new Blob([u8],{type:"video/mp4"}));
      v.load();
    }catch(e){}
  });

  try{
    var saved=JSON.parse(localStorage.getItem("xmas_cfg")||"null");
    if(saved){
      if(saved.theme&&THEMES[saved.theme])applyTheme(saved.theme);
      if(typeof saved.l1==="string")in1.value=saved.l1;
      if(typeof saved.l2==="string")in2.value=saved.l2;
    }
  }catch(e){}

  function esc(str){
    return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  document.getElementById("exportBtn").addEventListener("click",function(){
    applyTheme(selected);
    applyTexts();
    var th=THEMES[selected]||THEMES.orig;
    var t1=(in1.value||"").trim(),t2=(in2.value||"").trim();
    var headTitle=t1||"Merry Christmas";
    var headSub=t2||"专属星空圣诞树 · 愿你岁岁常安";
    var g1Html=t1?'<div class="g-line1" id="g1">'+esc(t1)+'</div>':'<div class="g-line1" id="g1" style="display:none"></div>';
    var g2Html=t2?'<div class="g-line2" id="g2">'+esc(t2)+'</div>':'<div class="g-line2" id="g2" style="display:none"></div>';
    var vttLines=[];
    if(t1)vttLines.push(t1);
    if(t2)vttLines.push(t2);
    var trackHtml="";
    if(vttLines.length>0){
      var vtt="WEBVTT\n\n00:14.750 --> 00:18.000 line:80%\n"+vttLines.join("\n")+"\n";
      trackHtml='<track id="trk" kind="subtitles" srclang="zh" label="祝福语" default src="data:text/vtt;charset=utf-8,'+encodeURIComponent(vtt)+'">';
    }
    var outHtml='<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n'
      +'<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">\n'
      +'<title>'+esc(headTitle)+' · 星空圣诞树</title>\n<style>\n'
      +'*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}\n'
      +'html,body{width:100%;min-height:100%;background:#040814;color:#f7e7c4;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",sans-serif}\n'
      +'body{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px 14px 28px;background:radial-gradient(circle at 50% 22%,'+th.glow+' 0%,#040814 72%)}\n'
      +'.wrap{width:100%;max-width:760px;display:flex;flex-direction:column;gap:14px}\n'
      +'.header{text-align:center}\n'
      +'.header h1{font-family:Georgia,"Times New Roman",serif;font-size:clamp(24px,6vw,34px);font-weight:700;letter-spacing:.12em;color:#f7dfa2;text-shadow:0 0 20px rgba(246,204,116,.45)}\n'
      +'.header p{margin-top:4px;font-size:clamp(12px,3.2vw,13.5px);color:rgba(247,231,196,.72);letter-spacing:.18em}\n'
      +'.stage{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000;box-shadow:0 16px 42px rgba(0,0,0,.78),0 0 0 1px rgba(246,214,142,.22)}\n'
      +'video{position:relative;z-index:1;width:100%;height:100%;display:block;object-fit:contain;background:#000;filter:'+th.filter+'}\n'
      +'video::cue{background:transparent!important;background-color:transparent!important;color:#fff6dc;font-family:Georgia,"PingFang SC",serif;font-weight:700;text-shadow:0 2px 10px rgba(0,0,0,.95),0 0 18px rgba(246,202,110,.75)}\n'
      +'video::-webkit-media-text-track-display-backdrop{background:transparent!important;background-color:transparent!important}\n'
      +'.greeting-layer{position:absolute;z-index:20;left:0;right:0;bottom:14%;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;padding:10px 16px;opacity:0;transform:translate3d(0,8px,0);transition:opacity .7s ease,transform .7s ease;background:transparent}\n'
      +'.greeting-layer.show{opacity:1;transform:translate3d(0,0,0)}\n'
      +'.g-line1{font-family:Georgia,"Times New Roman",serif;font-size:clamp(18px,4.8vw,32px);font-weight:700;letter-spacing:.14em;color:#fff6dc;text-shadow:0 2px 10px rgba(0,0,0,.9),0 0 18px rgba(246,202,110,.72);text-align:center;line-height:1.25}\n'
      +'.g-line2{margin-top:4px;font-size:clamp(12px,3vw,18px);font-weight:600;letter-spacing:.2em;color:#ffefc9;text-shadow:0 2px 8px rgba(0,0,0,.92),0 0 14px rgba(246,202,110,.6);text-align:center}\n'
      +'.tip{font-size:12px;color:rgba(247,231,196,.55);letter-spacing:.08em;text-align:center}\n'
      +'</style>\n</head>\n<body>\n<div class="wrap">\n  <div class="header">\n    <h1>'+esc(headTitle)+'</h1>\n    <p>'+esc(headSub)+'</p>\n  </div>\n'
      +'  <div class="stage">\n    <video id="v" controls playsinline webkit-playsinline x5-playsinline preload="metadata" loop poster="'+rawPoster+'" src="'+rawSrc+'">'+trackHtml+'</video>\n'
      +'    <div class="greeting-layer" id="gl">\n      '+g1Html+'\n      '+g2Html+'\n    </div>\n  </div>\n'
      +'  <div class="tip">点击播放按钮开启星空与音乐</div>\n</div>\n'
      +'<scr'+'ipt>(function(){var v=document.getElementById("v"),gl=document.getElementById("gl"),g1=document.getElementById("g1"),g2=document.getElementById("g2"),done=false;function setTrack(show){try{if(v.textTracks&&v.textTracks.length>0)v.textTracks[0].mode=show?"showing":"hidden";}catch(e){}}function isFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement||v.webkitDisplayingFullscreen);}function sync(){var hasText=((g1.textContent||"").length>0||(g2.textContent||"").length>0);var show=v.currentTime>=14.75&&hasText;if(isFs()){gl.classList.remove("show");setTrack(true);}else{setTrack(false);gl.classList.toggle("show",show);}}setTrack(false);v.addEventListener("timeupdate",sync);v.addEventListener("seeked",sync);v.addEventListener("playing",sync);v.addEventListener("webkitbeginfullscreen",function(){setTrack(true);gl.classList.remove("show");});v.addEventListener("webkitendfullscreen",sync);document.addEventListener("fullscreenchange",sync);document.addEventListener("webkitfullscreenchange",sync);setInterval(sync,250);v.addEventListener("error",function(){if(done)return;done=true;try{var s=v.getAttribute("src")||"",idx=s.indexOf("base64,");if(idx<0)return;var bin=atob(s.slice(idx+7)),u8=new Uint8Array(bin.length);for(var k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);v.src=(window.URL||window.webkitURL).createObjectURL(new Blob([u8],{type:"video/mp4"}));v.load();}catch(e){}});})();</scr'+'ipt>\n'
      +'</body>\n</html>';

    var blob=new Blob([outHtml],{type:"text/html;charset=utf-8"});
    var url=(window.URL||window.webkitURL).createObjectURL(blob);
    var a=document.createElement("a");
    var fileName="Merry_Christmas_"+th.name+".html";
    a.href=url;
    a.download=fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){document.body.removeChild(a);(window.URL||window.webkitURL).revokeObjectURL(url);},1000);
    expTip.textContent="已按「"+th.name+"」设定导出 "+fileName+"（纯净分享版，不含编辑面板）";
    expTip.classList.add("show");
  });

  applyTexts();
})();
