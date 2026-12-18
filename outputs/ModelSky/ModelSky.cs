using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.Threading;

internal static class ModelSky {
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr h, int n);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);

    static readonly string folder = AppDomain.CurrentDomain.BaseDirectory;
    static ProcessStartInfo WithoutConsole(string exe, string args) {
        return new ProcessStartInfo(exe, args) {
            WorkingDirectory = folder, UseShellExecute = false, CreateNoWindow = true
        };
    }

    static string ResolveApp() {
        string shell = Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe");
        const string query = "$ErrorActionPreference='Stop';$p=Get-AppxPackage -Name OpenAI.Codex;" +
            "if($p.PackageFamilyName -ne 'OpenAI.Codex_2p2nqsd0c76g0' -or $p.SignatureKind -ne 'Store'){exit 2};" +
            "$f=Join-Path $p.InstallLocation 'app\\ChatGPT.exe';" +
            "if((Get-AuthenticodeSignature -LiteralPath $f).Status -ne 'Valid'){exit 3};" +
            "[Console]::WriteLine($f)";
        var psi=WithoutConsole(shell, "-NoLogo -NoProfile -NonInteractive -Command \"" + query + "\"");
        psi.EnvironmentVariables["PSModulePath"]=Path.Combine(Path.GetDirectoryName(shell),"Modules");
        psi.RedirectStandardOutput=true;psi.RedirectStandardError=true;psi.RedirectStandardInput=true;
        using (var p=Process.Start(psi)) {
            p.StandardInput.Close();if(!p.WaitForExit(30000)){p.Kill();throw new Exception("检查 ChatGPT 安装超时。");}
            string file=p.StandardOutput.ReadToEnd().Trim();
            #if TEST
            File.WriteAllText(Path.Combine(folder,"resolve.txt"),p.ExitCode+" / "+file+" / "+p.StandardError.ReadToEnd());
#endif
            if(p.ExitCode!=0 || !File.Exists(file))throw new Exception("无法验证 ChatGPT 安装或签名。请检查应用是否已更新。");
            return file;
        }
    }

    static void Launch() {
        string app=ResolveApp();
#if !TEST
        bool running=false;
        foreach (var proc in Process.GetProcessesByName("ChatGPT")) {
            using(proc) {
                try {
                    if (!String.Equals(proc.MainModule.FileName,app,StringComparison.OrdinalIgnoreCase))continue;
                    running=true;
                    IntPtr h=proc.MainWindowHandle;
                    if(h==IntPtr.Zero)continue;
                    if(IsIconic(h))ShowWindowAsync(h,9);
                    SetForegroundWindow(h);
                    return;
                } catch(InvalidOperationException){} catch(System.ComponentModel.Win32Exception){}
            }
        }
        if(running){Process.Start(WithoutConsole(app,""));return;}
#endif
        string node=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),@"nodejs\node.exe");
        string js=Path.Combine(folder,"launch.cjs");
        if(!File.Exists(node)||!File.Exists(js)||!File.Exists(Path.Combine(folder,"sky.js")))
            throw new Exception("缺少 Node.js、launch.cjs 或 sky.js。");
        using(var child=Process.Start(WithoutConsole(node,"\""+js+"\" \""+app+"\""))) {
            if(child.WaitForExit(1600)&&child.ExitCode!=0)throw new Exception("主题启动失败，错误码 "+child.ExitCode);
        }
    }
    [STAThread] static int Main() {
        try{
            using(var gate=new Mutex(false,@"Local\ModelSkyLaunch_1")){
                if(!gate.WaitOne(0))return 0;
                try{Launch();}finally{gate.ReleaseMutex();}
            }
            return 0;
        }catch(Exception e){
#if TEST
            File.WriteAllText(Path.Combine(folder,"error.txt"),e.Message);
#else
            MessageBox.Show(e.Message,"ModelSky",MessageBoxButtons.OK,MessageBoxIcon.Warning);
#endif
            return 1;
        }
    }
}


