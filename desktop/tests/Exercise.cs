using System;
using System.IO;
using System.Threading.Tasks;
internal sealed partial class Studio {
    async Task Exercise(){
        string log=Path.Combine(Program.Home,"checks.txt");
        File.AppendAllText(log,"Started "+local.Origin+"\n");
        for(int i=0;i<150&&!ready;i++)await Task.Delay(100);
        if(!ready)throw new Exception("Navigation timeout");
        await Task.Delay(550);
        if(!File.Exists(Path.Combine(Program.Home,"editor.png"))){
            using(var file=File.Create(Path.Combine(Program.Home,"editor.png")))
                await view.CoreWebView2.CapturePreviewAsync(Microsoft.Web.WebView2.Core.CoreWebView2CapturePreviewImageFormat.Png,file);
        }
        string result=await view.ExecuteScriptAsync(@"(()=>{
            const name=document.querySelector('#edit-profile input[name=name]');
            if(!name||!window.portfolio)return document.body.innerText.slice(0,80);
            let old=name.value;
            name.value='Test Profile';
            name.dispatchEvent(new Event('input',{bubbles:true}));
            window.probe='pending';
            (async()=>{
                if(!await portfolioStudio.ready)throw Error('No backend');
                document.querySelector('#create-resume').click();
                const wait=async check=>{for(let i=0;i<130;i++){if(check())return;await new Promise(resolve=>setTimeout(resolve,65))}throw Error('Timeout '+document.querySelector('#cv-status').textContent)};
                await wait(()=>cvEditor.open&&!cvEditor.busy);
                const last=document.querySelector('#cv-page section:last-child');
                if(!last.textContent.includes('End of example')){
                  document.querySelector('[data-cv=atlas]').click();
                  last.innerHTML+='<p>Example sentence for the next sheet. Each line stays in the document.</p>'.repeat(55)+'<p>End of example</p>';
                  last.dispatchEvent(new Event('input',{bubbles:true}));
                  document.querySelector('#cv-numbers').click();
                }
                if(document.querySelectorAll('[data-cv]').length!==6||document.querySelectorAll('#cv-sheets>div').length<2)throw Error('Missing pagination or themes');
                document.querySelector('#cv-download').click();
                await wait(()=>document.querySelector('#cv-status').textContent==='PDF saved.');
                if(readProfile().resume)document.querySelector('#cv-back').click();else document.querySelector('#cv-attach').click();
                await wait(()=>!cvEditor.open);
                if(!await saveChanges()) throw Error(saveStatus.innerText);
                if(!document.querySelector('#portfolio-preview').contentDocument.querySelector('#home'))throw Error('preview');
                const r=await fetch('/api/studio/export',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profile:saved,path:"+new System.Web.Script.Serialization.JavaScriptSerializer().Serialize(Program.Home)+@"})});
                if(!r.ok)throw Error(await r.text());
                window.probe='pass';
            })().catch(e=>window.probe=String(e));
            return 'editing '+old;
        })()");
        File.AppendAllText(log,result+"\n");
        if(!result.Contains("editing "))throw new Exception(result);
        for(int i=0;i<100;i++){
            await Task.Delay(100);result=await view.ExecuteScriptAsync("window.probe");
            if(result!="\"pending\"")break;
        }
        if(result!="\"pass\"")throw new Exception("Editor test "+result);
        File.AppendAllText(log,"PDF creation, save, preview and export passed\n");
        Close();
    }
}
