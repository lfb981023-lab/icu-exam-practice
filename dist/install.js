(() => {
  const $ = id => document.getElementById(id);
  const entry = $('install-entry');
  if (!entry) return;
  const help = $('install-help');
  const openButton = $('install-open');
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const inApp = /MicroMessenger|\bQQ\//i.test(ua);
  const displayMode = window.matchMedia ? window.matchMedia('(display-mode: standalone)') : null;
  let installPrompt = null;
  let prompting = false;
  const standalone = () => navigator.standalone === true || !!displayMode?.matches;
  const status = message => {
    $('install-status').textContent = message;
    $('install-status').hidden = !message;
  };
  const updateEntry = () => { entry.hidden = standalone(); };
  const setHelp = shown => {
    help.hidden = !shown;
    openButton.setAttribute('aria-expanded', String(shown));
  };

  updateEntry();
  if (displayMode?.addEventListener) displayMode.addEventListener('change', updateEntry);
  else if (displayMode?.addListener) displayMode.addListener(updateEntry);
  $('install-browser-note').hidden = !inApp;
  if (ios) {
    $('install-ios').classList.add('install-current');
    $('install-android').hidden = true;
  } else if (android) {
    $('install-android').classList.add('install-current');
    $('install-ios').hidden = true;
  }

  async function requestInstall() {
    if (!installPrompt || prompting) { setHelp(true); return; }
    prompting = true;
    $('install-now').disabled = true;
    const event = installPrompt;
    installPrompt = null;
    try {
      await event.prompt();
      const choice = await event.userChoice;
      status(choice?.outcome === 'accepted'
        ? '请按手机系统提示完成添加，然后从桌面的“重症刷题”图标打开。'
        : '暂未添加。你仍可继续答题，稍后也可通过浏览器菜单添加。');
    } catch {
      status('本次未能打开系统添加窗口，请按下方浏览器步骤操作。');
    } finally {
      prompting = false;
      $('install-native').hidden = true;
      $('install-now').disabled = false;
    }
  }

  openButton.addEventListener('click', () => {
    if (installPrompt) { setHelp(true); requestInstall(); }
    else setHelp(help.hidden);
  });
  $('install-now').addEventListener('click', requestInstall);
  $('install-close').addEventListener('click', () => { setHelp(false); openButton.focus(); });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    if (standalone() || inApp) return;
    installPrompt = event;
    $('install-native').hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    entry.hidden = true;
  });
  $('install-copy').addEventListener('click', async () => {
    const field = $('install-url');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(field.value);
      status('链接已复制，可粘贴到手机浏览器中打开。');
    } catch {
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      status('请长按已选中的链接，选择“复制”。');
    }
  });

  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || local)) {
    const release = $('app-release').textContent.trim();
    const checkButton = $('check-update');
    const applyButton = $('apply-update');
    const updateStatus = message => {
      $('update-status').textContent = message;
      $('update-status').hidden = !message;
    };
    const recovery = $('update-recovery');
    const recoveryPage = /^\/update(?:\.html)?\/?$/.test(location.pathname);
    let registrationPromise, checking = false, manualCheck = false, lastCheck = 0, newerReady = false;
    const register = () => registrationPromise ||= navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'}).catch(error => {
      registrationPromise = null;
      throw error;
    });
    const workerVersion = worker => new Promise(resolve => {
      if (!worker) { resolve(null); return; }
      const channel = new MessageChannel();
      const finish = value => { clearTimeout(timer); channel.port1.close(); resolve(value); };
      const timer = setTimeout(() => finish(null), 4500);
      channel.port1.onmessage = event => finish(event.data?.release || null);
      try { worker.postMessage({type:'GET_APP_VERSION'}, [channel.port2]); }
      catch { finish(null); }
    });
    const compareVersions = (a,b) => {
      const left=a.split('.').map(Number), right=b.split('.').map(Number);
      for(let i=0;i<Math.max(left.length,right.length);i++){
        const diff=(left[i]||0)-(right[i]||0);
        if(diff) return diff;
      }
      return 0;
    };
    function showOffline(state) {
      if (state?.type !== 'OFFLINE_STATUS' || state.release !== release) return;
      const line=$('offline-status');
      line.hidden=false;
      line.textContent=state.ready ? state.total+' 个题库已可离线练习。'
        : '已有 '+state.count+' / '+state.total+' 个题库可离线练习。联网时可继续答题，点“检查更新”可补下载。';
    }
    function prepareOffline(worker) {
      const channel=new MessageChannel();
      const timer=setTimeout(()=>channel.port1.close(),12000);
      channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();showOffline(e.data);};
      worker.postMessage({type:'GET_OFFLINE_STATUS'},[channel.port2]);
      if (navigator.onLine) worker.postMessage({type:'PREPARE_OFFLINE'});
    }
    function waitForActivation(worker) {
      return new Promise((resolve,reject)=>{
        const finish=error=>{
          clearTimeout(timer);worker.removeEventListener('statechange',changed);
          if(error)reject(error);else resolve();
        };
        const changed=()=>{
          if(worker.state==='activated')finish();
          if(worker.state==='redundant')finish(new Error('Installation interrupted'));
        };
        const timer=setTimeout(()=>finish(new Error('Installation still pending')),65000);
        worker.addEventListener('statechange',changed);changed();
      });
    }
    function withTimeout(promise,ms){
      let timer;
      return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Network timeout')),ms);})])
        .finally(()=>clearTimeout(timer));
    }
    async function showReady(registration, manual) {
      const worker=registration.active;
      const activeRelease=await workerVersion(worker);
      if(!activeRelease){
        if(manual){updateStatus('暂时无法确认桌面版本。可继续在线练习，联网后再检查。');recovery.hidden=recoveryPage;}
        return;
      }
      const order=compareVersions(activeRelease,release);
      newerReady=order>0;applyButton.hidden=!newerReady;
      if(order>0){
        updateStatus('新版已准备好。完成当前题目后，点“更新并重新打开”。');
        recovery.hidden=true;
      }else if(order===0){
        recovery.hidden=true;
        if(manual || recoveryPage) {
          const controller=navigator.serviceWorker.controller;
          const controllingRelease=controller===worker ? activeRelease : await workerVersion(controller);
          updateStatus(controllingRelease===release
            ? '当前已是最新版本 '+release+'。原桌面入口可继续使用。'
            : '新版在线题库已打开，正在同步原桌面入口。可以先做题。');
        }
        prepareOffline(worker);
      }else if(manual || recoveryPage){
        updateStatus('已打开新版在线题库，原桌面入口正在更新。现在可以继续答题。');
      }
    }
    async function checkUpdate(manual = false) {
      if (!navigator.onLine) {
        if(manual) updateStatus('当前离线。已下载的题库可以练习，联网后再检查更新。');
        return;
      }
      if(manual){
        manualCheck=true;
        updateStatus('正在检查桌面版本…');
        checkButton.disabled=true;
      }
      if(checking || (!manual && Date.now()-lastCheck<60000))return;
      lastCheck=Date.now();checking=true;
      try {
        const reg=await withTimeout(register(),30000);
        if(!reg.installing && !reg.waiting) await withTimeout(reg.update(),30000);
        const worker=reg.installing || reg.waiting;
        if(worker) await waitForActivation(worker);
        await showReady(reg,manualCheck);
      } catch {
        if(!newerReady && (manualCheck || recoveryPage)){
          updateStatus(recoveryPage?'在线题库可以使用。桌面更新尚未完成，请在联网时再点“检查更新”。':'桌面更新尚未完成。可先打开在线恢复入口，或再次检查更新。');
          recovery.hidden=recoveryPage;
        }
      } finally {checking=false;manualCheck=false;checkButton.disabled=false;}
    }
    checkButton.addEventListener('click',()=>checkUpdate(true));
    applyButton.addEventListener('click',()=>{
      if(newerReady && window.confirm('更新将保留已提交的答题记录。当前未提交的选择会取消，现在重新打开吗？'))location.reload();
    });
    navigator.serviceWorker.addEventListener('message',e=>showOffline(e.data));
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      register().then(reg=>showReady(reg,manualCheck)).catch(()=>{});
    });
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate();});
    window.addEventListener('online',()=>{lastCheck=0;checkUpdate();});
    window.addEventListener('pageshow',()=>checkUpdate());
    checkUpdate();
  } else {
    $('check-update').addEventListener('click',()=>{
      $('update-status').hidden=false;
      $('update-status').textContent='当前浏览器支持在线答题。可用在线恢复入口打开最新题库。';
      $('update-recovery').hidden=/^\/update(?:\.html)?\/?$/.test(location.pathname);
    });
  }
})();
