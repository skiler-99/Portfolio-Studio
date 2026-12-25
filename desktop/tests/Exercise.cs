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
                for(let i=0;i<100&&!document.querySelector('#resume-download').href;i++)await new Promise(resolve=>setTimeout(resolve,80));
                const pdf=document.querySelector('#resume-download');
                if(!pdf.href||!pdf.href.startsWith('blob:'))throw Error('PDF builder');
                document.querySelector('#resume-close').click();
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
