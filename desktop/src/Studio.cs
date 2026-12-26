using System;
using System.IO;
using System.IO.Compression;
using System.Drawing;
using System.Reflection;
using System.Diagnostics;
using System.Threading;
using System.Threading.Tasks;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("Portfolio Studio")]
[assembly:AssemblyProduct("Portfolio Studio Desktop")]
[assembly:AssemblyVersion("1.2.1.0")]

internal static class Program {
    public static string Home,Runtime;
#if WINDOWCHECK
    public const string Title="Portfolio Studio - Window Test";
#else
    public const string Title="Portfolio Studio";
#endif
    [DllImport("kernel32",CharSet=CharSet.Unicode,SetLastError=true)]
    static extern IntPtr LoadLibrary(string path);
    [DllImport("user32")] static extern bool SetForegroundWindow(IntPtr hwnd);
    [DllImport("user32")] static extern bool ShowWindow(IntPtr hwnd,int mode);
    [DllImport("user32")] static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32",CharSet=CharSet.Unicode)] static extern IntPtr FindWindow(string cls,string title);
    static bool VerifyRuntime(string folder){
        // This manifest is embedded at build time. Never trust a marker in the cache.
        try{
            if(!Directory.Exists(folder) || (File.GetAttributes(folder)&FileAttributes.ReparsePoint)!=0)return false;
            using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("files.sha256"))
            using(var reader=new StreamReader(stream))
            using(var sha=System.Security.Cryptography.SHA256.Create()){
                string row;int checkedFiles=0;
                while((row=reader.ReadLine())!=null){
                    var file=Path.Combine(folder,row.Substring(65));
                    if(!File.Exists(file)||(File.GetAttributes(file)&FileAttributes.ReparsePoint)!=0)return false;
                    using(var input=File.OpenRead(file)){
                        if(BitConverter.ToString(sha.ComputeHash(input)).Replace("-","")!=row.Substring(0,64))return false;
                    }
                    checkedFiles++;
                }
                return checkedFiles>0;
            }
        }catch(IOException){return false;}catch(UnauthorizedAccessException){return false;}
    }
    static void MoveRuntime(string from,string to){
        for(int attempt=0;;attempt++){
            try{Directory.Move(from,to);return;}
            catch(Exception error){
                if(!(error is IOException||error is UnauthorizedAccessException)||attempt>=7)throw;
                Thread.Sleep(120*(attempt+1));
            }
        }
    }
    [STAThread] static void Main() {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Portfolio Studio Desktop");
        string mutexName=@"Local\PortfolioStudio.Desktop."+System.Security.Principal.WindowsIdentity.GetCurrent().User.Value;
#if WINDOWCHECK
        Home=Path.Combine(Path.GetDirectoryName(Application.ExecutablePath),"WindowData");
        mutexName+=".WindowTest";
#elif CHECK
        Home=Path.Combine(Path.GetDirectoryName(Application.ExecutablePath),"TestData");
        mutexName+=".Test";
#endif
        bool first;
        using(var mutex=new Mutex(true,mutexName,out first)){
            if(!first){
                var w=FindWindow(null,Title);
                if(w!=IntPtr.Zero){if(IsIconic(w))ShowWindow(w,9);SetForegroundWindow(w);}
                return;
            }
            try{
                Directory.CreateDirectory(Home);
                Runtime=Path.Combine(Home,"Runtime","BUILD_TAG");
                if(!VerifyRuntime(Runtime)){
                    string temp=Runtime+"-"+Guid.NewGuid().ToString("N");
                    Directory.CreateDirectory(temp);
                    using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("package.zip"))
                    using(var archive=new ZipArchive(stream,ZipArchiveMode.Read))archive.ExtractToDirectory(temp);
                    if(!VerifyRuntime(temp))throw new IOException("The app files failed verification. Check the download and available disk space.");
                    if(Directory.Exists(Runtime))MoveRuntime(Runtime,temp+"-previous");
                    MoveRuntime(temp,Runtime);
                }
                AppDomain.CurrentDomain.AssemblyResolve+=delegate(object sender,ResolveEventArgs args){
                    var n=new AssemblyName(args.Name).Name;
                    if(n=="Microsoft.Web.WebView2.Core"||n=="Microsoft.Web.WebView2.WinForms")
                        return Assembly.LoadFrom(Path.Combine(Runtime,n+".dll"));
                    return null;
                };
                if(LoadLibrary(Path.Combine(Runtime,"WebView2Loader.dll"))==IntPtr.Zero)throw new Exception("The WebView2 loader is unavailable.");
                Launch();
            }catch(Exception e){Report(e.Message);}
        }
    }
    public static void Report(string message){
#if CHECK
        File.AppendAllText(Path.Combine(Home,"failure.txt"),message+Environment.NewLine);
        Environment.ExitCode=1;
#else
        MessageBox.Show(message,Title,MessageBoxButtons.OK,MessageBoxIcon.Error);
#endif
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Launch(){using(var main=new Studio())Application.Run(main);}
}

// Windows closes the last job handle on abnormal host termination, too.
internal class Backend : IDisposable {
    [DllImport("kernel32",SetLastError=true)] static extern IntPtr CreateJobObject(IntPtr security,string name);
    [DllImport("kernel32",SetLastError=true)] static extern bool SetInformationJobObject(IntPtr h,int type,IntPtr data,uint size);
    [DllImport("kernel32",SetLastError=true)] static extern bool AssignProcessToJobObject(IntPtr h,IntPtr process);
    [DllImport("kernel32")] static extern bool CloseHandle(IntPtr h);
    IntPtr job;
    Process child;
    public readonly string Key=Guid.NewGuid().ToString("N");
    public string Origin;
    public async Task Start(){
        string data=Path.Combine(Program.Home,"Workspace");
        Directory.CreateDirectory(data);
        var start=new ProcessStartInfo(Path.Combine(Program.Runtime,"node.exe"),"\""+Path.Combine(Program.Runtime,"desktop.cjs")+"\"");
        start.WorkingDirectory=data;
        start.CreateNoWindow=true;
        start.UseShellExecute=false;
        start.RedirectStandardInput=true;
        start.RedirectStandardOutput=true;
        start.RedirectStandardError=true;
        start.EnvironmentVariables.Remove("NODE_OPTIONS");
        start.EnvironmentVariables.Remove("NODE_PATH");
        start.EnvironmentVariables["PORTFOLIO_DESKTOP_KEY"]=Key;
        // JOBOBJECT_EXTENDED_LIMIT_INFORMATION on x64, KILL_ON_JOB_CLOSE.
        job=CreateJobObject(IntPtr.Zero,null);
        var limits=new byte[144];limits[17]=0x20;
        var pinned=GCHandle.Alloc(limits,GCHandleType.Pinned);
        try{
            if(job==IntPtr.Zero || !SetInformationJobObject(job,9,pinned.AddrOfPinnedObject(),144))
                throw new Exception("Windows could not create a private process group.");
        }finally{pinned.Free();}
        child=Process.Start(start);
        child.BeginErrorReadLine();
        if(!AssignProcessToJobObject(job,child.Handle))throw new Exception("Windows could not attach the local editor.");
        var line=child.StandardOutput.ReadLineAsync();
        int port;
        if(await Task.WhenAny(line,Task.Delay(15000))!=line || !int.TryParse(await line,out port) || port<1 || port>65535)
            throw new Exception("Could not start the local editor. Check free space and permissions in "+data);
        Origin="http://127.0.0.1:"+port+"/";
    }
    public void Dispose(){
        if(child!=null){
            try{child.StandardInput.Close();if(!child.WaitForExit(2300))child.Kill();}catch{}
            child.Dispose();child=null;
        }
        if(job!=IntPtr.Zero){CloseHandle(job);job=IntPtr.Zero;}
    }
}

internal sealed partial class Studio : Form {
    readonly Backend local=new Backend();
    readonly WebView2 view=new WebView2();
    CoreWebView2Environment env;
    bool ready,closing,approved,pdfRunning;
    Form preview;
    public Studio(){
        Text=Program.Title;Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor=Color.FromArgb(245,248,255);
        StartPosition=FormStartPosition.CenterScreen;
        var bounds=Screen.PrimaryScreen.WorkingArea;
        Size=new Size(Math.Min(bounds.Width,1480),Math.Min(bounds.Height,970));
        MinimumSize=new Size(740,520);
        var label=new Label{Text="Opening Portfolio Studio…",Dock=DockStyle.Fill,TextAlign=ContentAlignment.MiddleCenter,Font=new Font("Segoe UI",16),ForeColor=Color.FromArgb(22,59,119)};
        Controls.Add(label);
        view.Dock=DockStyle.Fill;
        Controls.Add(view);
        Shown+=async delegate{
            try{
                await local.Start();
                if(IsDisposed)return;
                env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Home,"Browser"));
                if(IsDisposed)return;
                await Init(view,"editor.html");
#if CHECK
                await Exercise();
#endif
            }catch(Exception err){
                if(IsDisposed)return;
                Program.Report(err is WebView2RuntimeNotFoundException?"Microsoft Edge WebView2 is missing. Install the Evergreen WebView2 Runtime from Microsoft and reopen Portfolio Studio.":err.Message);
                approved=true;Close();
            }
        };
        FormClosing+=OnClosing;
        FormClosed+=delegate{if(preview!=null)preview.Dispose();view.Dispose();local.Dispose();};
    }
    async Task Init(WebView2 browser,string file){
        await browser.EnsureCoreWebView2Async(env);
        var core=browser.CoreWebView2;
        core.Settings.AreHostObjectsAllowed=false;
        core.Settings.IsGeneralAutofillEnabled=false;
        core.Settings.IsPasswordAutosaveEnabled=false;
        core.Settings.IsWebMessageEnabled=browser==view;
        if(browser==view)core.WebMessageReceived+=async delegate(object sender,CoreWebView2WebMessageReceivedEventArgs e){
            if(e.Source!=local.Origin+"editor.html"||pdfRunning)return;
            string message;
            try{message=e.TryGetWebMessageAsString();}catch{return;}
            if(message==null||!System.Text.RegularExpressions.Regex.IsMatch(message,@"^resume:(save|attach):(A4|Letter)$"))return;
            if(await core.ExecuteScriptAsync("Boolean(window.cvEditor && cvEditor.open && cvEditor.busy)")!="true")return;
            pdfRunning=true;
            string reply="Unable to generate the PDF. Try Print instead.";
            string payload="";
            try{
                bool letter=message.EndsWith("Letter");
                var options=env.CreatePrintSettings();
                options.ShouldPrintHeaderAndFooter=false;
                options.ShouldPrintBackgrounds=true;
                options.MarginTop=options.MarginBottom=options.MarginLeft=options.MarginRight=0;
                options.PageWidth=letter?8.5:210.0/25.4;
                options.PageHeight=letter?11:297.0/25.4;
                using(var stream=await core.PrintToPdfStreamAsync(options))
                using(var buffer=new MemoryStream()){
                    if(stream==null)throw new IOException();
                    await stream.CopyToAsync(buffer);
                    if(buffer.Length<1000||buffer.Length>10485760)throw new IOException();
                    var data=buffer.ToArray();
                    if(message.Contains(":attach:")){
                        reply="attach";payload=Convert.ToBase64String(data);
                    }else{
#if CHECK
                        File.WriteAllBytes(Path.Combine(Program.Home,"Preview.pdf"),data);
                        reply="PDF saved.";
#else
                        using(var save=new SaveFileDialog()){
                            save.Title="Save résumé as PDF";
                            save.Filter="PDF document (*.pdf)|*.pdf";save.FileName="Resume.pdf";save.DefaultExt="pdf";save.AddExtension=true;save.OverwritePrompt=true;
                            if(save.ShowDialog(this)==DialogResult.OK){
                                if(!String.Equals(Path.GetExtension(save.FileName),".pdf",StringComparison.OrdinalIgnoreCase))throw new IOException();
                                File.WriteAllBytes(save.FileName,data);
                                reply="PDF saved.";
                            }else reply="Save cancelled. Your draft is still available.";
                        }
#endif
                    }
                }
            }catch{reply="Unable to save the PDF. Check your file location or try Print.";}
            finally{pdfRunning=false;}
            if(!IsDisposed)await core.ExecuteScriptAsync("window.resumeFinished('"+reply+"','"+payload+"')");
        };
        core.Settings.IsStatusBarEnabled=false;
        core.Settings.AreDevToolsEnabled=false;
        core.AddWebResourceRequestedFilter(local.Origin+"*",CoreWebView2WebResourceContext.All);
        core.WebResourceRequested+=delegate(object sender,CoreWebView2WebResourceRequestedEventArgs e){
            if(e.Request.Uri.StartsWith(local.Origin,StringComparison.Ordinal))
                e.Request.Headers.SetHeader("X-Studio-Session",local.Key);
        };
        core.NavigationStarting+=delegate(object sender,CoreWebView2NavigationStartingEventArgs e){
            if(!e.Uri.StartsWith(local.Origin,StringComparison.Ordinal)){
                e.Cancel=true;if(e.IsUserInitiated)External(e.Uri);
            }
        };
        core.NewWindowRequested+=async delegate(object sender,CoreWebView2NewWindowRequestedEventArgs e){
            e.Handled=true;
            if(!e.IsUserInitiated)return;
            var url=e.Uri;
            if(url.StartsWith(local.Origin,StringComparison.Ordinal)){
                if(preview!=null&&!preview.IsDisposed){preview.Activate();return;}
                preview=new Form{Text="Saved portfolio",StartPosition=FormStartPosition.CenterParent,Size=Size,Icon=Icon};
                var saved=new WebView2{Dock=DockStyle.Fill};
                preview.Controls.Add(saved);preview.Show(this);
                try{await Init(saved,url.Substring(local.Origin.Length));}
                catch(Exception ex){if(!preview.IsDisposed)Program.Report(ex.Message);}
            }else External(url);
        };
        browser.NavigationCompleted+=delegate(object sender,CoreWebView2NavigationCompletedEventArgs e){
            if(browser!=view)return;
            if(e.IsSuccess){ready=true;view.BringToFront();view.Focus();}
            else if(!approved){Program.Report("The editor window did not load. Please restart Portfolio Studio.");approved=true;Close();}
        };
        core.Navigate(local.Origin+file);
    }
    static void External(string url){
        Uri u;
        if(!Uri.TryCreate(url,UriKind.Absolute,out u)||!(u.Scheme=="https"||u.Scheme=="http"||u.Scheme=="mailto"||u.Scheme=="tel"))return;
        try{Process.Start(new ProcessStartInfo(u.AbsoluteUri){UseShellExecute=true});}catch{Program.Report("Windows could not open this link.");}
    }
    async void OnClosing(object sender,FormClosingEventArgs e){
        if(approved||!ready||e.CloseReason==CloseReason.WindowsShutDown)return;
        e.Cancel=true;
        if(closing)return;
        closing=true;
        try{
            if(pdfRunning)return;
            if(await view.ExecuteScriptAsync("Boolean(window.cvEditor && cvEditor.open)")=="true"){
                if(await view.ExecuteScriptAsync("cvEditor.busy")=="true")return;
                await view.ExecuteScriptAsync("window.resumeSaved='waiting';cvEditor.save().then(ok=>window.resumeSaved=ok?'yes':'no').catch(()=>window.resumeSaved='no')");
                string cv;
                int attempts=0;
                do{await Task.Delay(70);cv=await view.ExecuteScriptAsync("window.resumeSaved");}while(cv=="\"waiting\""&&++attempts<60);
                if(cv!="\"yes\"")return;
            }
            var query=view.ExecuteScriptAsync("(publishing || saveButton.disabled || portfolioStudio.working || pendingSelections) ? 2 : dirty ? 1 : 0");
            string state=(await Task.WhenAny(query,Task.Delay(2500))==query)?await query:"unknown";
            if(state=="2"){
                MessageBox.Show(this,"Please let the current save, upload or publishing operation finish, then close the window.",Text);return;
            }
            if(state=="1"){
                var answer=MessageBox.Show(this,"Save your changes before closing?",Text,MessageBoxButtons.YesNoCancel,MessageBoxIcon.Question);
                if(answer==DialogResult.Cancel)return;
                if(answer==DialogResult.Yes){
                    await view.ExecuteScriptAsync("window.desktopSave='saving'; if(form.reportValidity()){saveChanges().then(ok=>window.desktopSave=ok?'done':'failed').catch(()=>window.desktopSave='failed')}else window.desktopSave='failed'");
                    string result;
                    do {await Task.Delay(100);result=await view.ExecuteScriptAsync("window.desktopSave");}while(result=="\"saving\"");
                    if(result!="\"done\"")return;
                }
            }else if(state!="0"&&!ConfirmExit())return;
        }catch{if(!ConfirmExit())return;}
        finally{closing=false;}
        approved=true;Close();
    }
    bool ConfirmExit(){
        return MessageBox.Show(this,"The editor is not responding. Close and discard any unsaved changes?",Text,MessageBoxButtons.YesNo,MessageBoxIcon.Warning)==DialogResult.Yes;
    }
}
