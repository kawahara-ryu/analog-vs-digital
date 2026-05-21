const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(f,t,d,v=0.1){if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(audioCtx.destination);o.start();g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+d);o.stop(audioCtx.currentTime+d);}
function playClick(){playTone(900,'triangle',0.04);}
function playCorrect(){playTone(659,'sine',0.1,0.1);setTimeout(()=>playTone(880,'sine',0.15,0.12),100);setTimeout(()=>playTone(1047,'sine',0.2,0.12),200);}
function playWrong(){playTone(220,'sawtooth',0.3,0.15);}
function playClear(){[523,587,659,784,880,1047,1175,1319].forEach((f,i)=>setTimeout(()=>playTone(f,'sine',0.1,0.1),i*90));}

const screens={title:document.getElementById('screen-title'),stage1:document.getElementById('screen-stage1'),stage2:document.getElementById('screen-stage2'),stage3:document.getElementById('screen-stage3'),gameover:document.getElementById('screen-gameover'),clear:document.getElementById('screen-clear')};
function hideAllScreens(){Object.values(screens).forEach(s=>s.classList.remove('active'));}

function startGame(){
    playClick();hideAllScreens();
    document.getElementById('sample-count').value=4;
    document.getElementById('s1-next').disabled=true;
    drawWave();
    screens.stage1.classList.add('active');
}

// ===== STAGE 1: サンプリング =====
function drawWave(){
    const canvas=document.getElementById('wave-canvas');
    const ctx=canvas.getContext('2d');
    const W=canvas.width,H=canvas.height;
    ctx.clearRect(0,0,W,H);
    
    // アナログ波形（なめらかな正弦波）
    ctx.strokeStyle='rgba(100,255,218,0.3)';
    ctx.lineWidth=2;
    ctx.beginPath();
    for(let x=0;x<W;x++){
        const y=H/2-Math.sin(x/W*Math.PI*4)*70;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();
    ctx.fillStyle='rgba(100,255,218,0.1)';
    ctx.font='12px DotGothic16';
    ctx.fillText('← アナログ（元の波形）',10,20);
    
    // サンプリング点
    const samples=parseInt(document.getElementById('sample-count').value);
    document.getElementById('sample-count-val').textContent=samples;
    
    const samplePoints=[];
    for(let i=0;i<samples;i++){
        const x=(i/(samples-1))*W;
        const y=H/2-Math.sin(x/W*Math.PI*4)*70;
        samplePoints.push({x,y});
    }
    
    // サンプリング点を線で結ぶ（デジタル的な階段状）
    ctx.strokeStyle='#ff6b6b';
    ctx.lineWidth=2;
    ctx.beginPath();
    samplePoints.forEach((p,i)=>{
        if(i===0){ctx.moveTo(p.x,p.y);}
        else{
            ctx.lineTo(p.x,samplePoints[i-1].y);// 水平
            ctx.lineTo(p.x,p.y);// 垂直
        }
    });
    ctx.stroke();
    
    // サンプリング点を描画
    ctx.fillStyle='#ff6b6b';
    samplePoints.forEach(p=>{
        ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();
    });
    
    ctx.fillStyle='rgba(255,107,107,0.3)';
    ctx.fillText('← デジタル（サンプリング後）',10,H-10);
    
    // 品質表示
    let quality='';
    if(samples<=5)quality='📉 荒い！元の波形と全然違う…';
    else if(samples<=10)quality='📊 だんだん近づいてきた';
    else if(samples<=19)quality='📈 かなり近い！もう少し！';
    else quality='🎵 CD音質級！ほぼ元の波形と一致！';
    document.getElementById('sample-quality').textContent=quality;
    
    if(samples>=20)document.getElementById('s1-next').disabled=false;
}

function checkStage1(){
    if(parseInt(document.getElementById('sample-count').value)<20){
        alert('サンプリング回数を20以上にしてください！');return;
    }
    playCorrect();
    alert('🎉 実験成功！\n\n✅ サンプリング回数が多いほど元の波形に近づく！\nCD音質は1秒間に44100回もサンプリングしている！\n\n💡 これが「標本化(サンプリング)」の原理だ！');
    hideAllScreens();
    document.getElementById('quant-bit').value=2;
    document.getElementById('s2-next').disabled=true;
    drawQuant();
    screens.stage2.classList.add('active');
}

// ===== STAGE 2: 量子化 =====
function drawQuant(){
    const canvas=document.getElementById('quant-canvas');
    const ctx=canvas.getContext('2d');
    const W=canvas.width,H=canvas.height;
    ctx.clearRect(0,0,W,H);
    
    const bits=parseInt(document.getElementById('quant-bit').value);
    const levels=Math.pow(2,bits);
    document.getElementById('quant-bit-val').textContent=bits;
    document.getElementById('quant-levels').textContent=levels;
    
    // 量子化レベルの横線
    ctx.strokeStyle='rgba(189,147,249,0.2)';
    ctx.lineWidth=1;
    for(let i=0;i<=levels;i++){
        const y=H-(i/levels)*H;
        ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
    }
    
    // アナログ波形
    ctx.strokeStyle='rgba(100,255,218,0.3)';
    ctx.lineWidth=2;
    ctx.beginPath();
    for(let x=0;x<W;x++){
        const val=(Math.sin(x/W*Math.PI*3)+1)/2;
        const y=H-val*H;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();
    
    // 量子化後の階段状波形
    ctx.strokeStyle='#bd93f9';
    ctx.lineWidth=3;
    ctx.beginPath();
    const step=W/40;
    for(let x=0;x<W;x+=step){
        const val=(Math.sin(x/W*Math.PI*3)+1)/2;
        const quantized=Math.round(val*levels)/levels;
        const y=H-quantized*H;
        const nextX=Math.min(x+step,W);
        if(x===0)ctx.moveTo(x,y);
        ctx.lineTo(nextX,y);
    }
    ctx.stroke();
    
    let quality='';
    if(bits<=2)quality='📉 ガタガタ！2bit='+levels+'段階しかない…';
    else if(bits<=3)quality='📊 '+levels+'段階。まだカクカク';
    else if(bits<=5)quality='📈 '+levels+'段階！かなりなめらかに！';
    else quality='🎵 '+levels+'段階！ほぼ完璧！(CD=65536段階)';
    document.getElementById('quant-quality').textContent=quality;
    
    if(bits>=4)document.getElementById('s2-next').disabled=false;
}

function checkStage2(){
    if(parseInt(document.getElementById('quant-bit').value)<4){
        alert('ビット数を4以上にしてください！');return;
    }
    playCorrect();
    alert('🎉 実験成功！\n\n✅ ビット数が多い → 段階が細かい → 精密な表現\n1bit=2段階, 8bit=256段階, 16bit=65536段階！\n\n💡 ビットを増やすほど「量子化誤差」が小さくなる！\nただし、どれだけ増やしても完全には一致しない（必ず誤差が残る）');
    hideAllScreens();
    analogNoise=0;analogCount=0;digitalCount=0;
    document.getElementById('analog-count').textContent='0';
    document.getElementById('digital-count').textContent='0';
    document.getElementById('copy-result').textContent='';
    document.getElementById('s3-next').disabled=true;
    drawOriginalWaves();
    screens.stage3.classList.add('active');
}

// ===== STAGE 3: コピー劣化 =====
let analogNoise=0;
let analogCount=0;
let digitalCount=0;

function drawOriginalWaves(){
    drawAnalogWave(0);
    drawDigitalWave();
}

function drawAnalogWave(noise){
    const canvas=document.getElementById('analog-canvas');
    const ctx=canvas.getContext('2d');
    const W=canvas.width,H=canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#0a0a2e';ctx.fillRect(0,0,W,H);
    
    ctx.strokeStyle='#ff6b6b';
    ctx.lineWidth=2;
    ctx.beginPath();
    for(let x=0;x<W;x++){
        const base=Math.sin(x/W*Math.PI*4)*50;
        const n=noise*(Math.random()-0.5)*2;
        const y=H/2-base+n;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();
}

function drawDigitalWave(){
    const canvas=document.getElementById('digital-canvas');
    const ctx=canvas.getContext('2d');
    const W=canvas.width,H=canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#0a0a2e';ctx.fillRect(0,0,W,H);
    
    ctx.strokeStyle='#64ffda';
    ctx.lineWidth=2;
    ctx.beginPath();
    for(let x=0;x<W;x++){
        const y=H/2-Math.sin(x/W*Math.PI*4)*50;
        x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    }
    ctx.stroke();
}

function analogCopy(){
    playClick();
    analogCount++;
    analogNoise+=8;
    document.getElementById('analog-count').textContent=analogCount;
    drawAnalogWave(analogNoise);
    playTone(100+Math.random()*200,'sawtooth',0.1,0.05*Math.min(analogCount,10));
    updateCopyResult();
}

function digitalCopy(){
    playClick();
    digitalCount++;
    document.getElementById('digital-count').textContent=digitalCount;
    drawDigitalWave();// 常に同じ！
    playTone(800,'square',0.03,0.05);
    updateCopyResult();
}

function updateCopyResult(){
    const r=document.getElementById('copy-result');
    let text='';
    if(analogCount>=1&&digitalCount>=1){
        text='📊 アナログ: コピーのたびにノイズが蓄積して劣化中…\n💿 デジタル: 何回コピーしても同じ！';
    }
    if(analogCount>=5&&digitalCount>=5){
        text='🎯 結論が見えてきた！\n📼 アナログ: '+analogCount+'回で波形がぐちゃぐちゃに\n💿 デジタル: '+digitalCount+'回コピーしてもビクともしない！';
        document.getElementById('s3-next').disabled=false;
    }
    if(analogCount>=10){
        text+= '\n\n⚠️ アナログ'+analogCount+'回目…もはや元の波形の面影がない！';
    }
    r.textContent=text;
}

function checkStage3(){
    if(analogCount<5||digitalCount<5){alert('両方とも5回以上コピーしてください！');return;}
    playCorrect();
    setTimeout(()=>{playClear();hideAllScreens();screens.clear.classList.add('active');},500);
}
