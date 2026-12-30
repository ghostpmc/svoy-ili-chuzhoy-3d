// «Свой или чужой 3D» на своём компьютере, без установки чего-либо.
// Раздаёт папку с игрой только этому компьютеру (127.0.0.1), открывает её отдельным окном Chrome или Edge
// и закрывается вместе с этим окном. Из этого файла собран play.exe, его же напрямую запускает play.bat.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Свой или чужой 3D")]
[assembly: AssemblyProduct("Свой или чужой 3D")]
[assembly: AssemblyVersion("1.0.0.0")]

public static class Play
{
    const string Name = "Свой или чужой 3D", Mark = "svoy-3d", Site = "https://ghostpmc.github.io/svoy-ili-chuzhoy-3d/";
    static string root, data;
    static int port;
    static Process game;
    static volatile bool again;

    [STAThread]
    public static void Main() { Run(AppDomain.CurrentDomain.BaseDirectory); }

    public static void Run(string dir)
    {
        root = Path.GetFullPath(dir).TrimEnd('\\') + "\\";
        data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "SvoyIliChuzhoy3D-play");
        Directory.CreateDirectory(data);
        if (!File.Exists(root + "index.html") || !File.Exists(root + "game\\core.js"))
        {
            DialogResult a = MessageBox.Show("Рядом с программой нет файлов игры.\n\nОткрыть игру с сайта? Нужен интернет.\n\nЧтобы играть без интернета, скачайте архив с GitHub, распакуйте его целиком и запустите play.exe из распакованной папки.", Name, MessageBoxButtons.YesNo, MessageBoxIcon.Question);
            if (a == DialogResult.Yes) Open(Site);
            return;
        }

        // адрес всегда один и тот же, иначе браузер не найдёт прошлый прогресс
        TcpListener web = null;
        for (int p = 8137; p < 8147 && web == null; p++)
        {
            try { web = new TcpListener(IPAddress.Loopback, p); web.ExclusiveAddressUse = true; web.Start(64); port = p; }
            catch (SocketException) { web = null; if (Ours(p)) { port = p; Open(Here()); return; } }
        }
        if (web == null) { MessageBox.Show("Не нашлось свободного порта с 8137 по 8146. Закройте лишние программы и попробуйте снова.", Name); return; }
        Thread t = new Thread(delegate() { Serve(web); }); t.IsBackground = true; t.Start();

        do { again = false; Wait(Open(Here())); } while (again);
        web.Stop();
    }

    /* ---------- окно игры ---------- */
    static string Browser()
    {
        string[] where = { "ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA" }, what = { "Google\\Chrome\\Application\\chrome.exe", "Microsoft\\Edge\\Application\\msedge.exe" };
        foreach (string b in what) foreach (string w in where)
        {
            string d = Environment.GetEnvironmentVariable(w);
            if (!string.IsNullOrEmpty(d) && File.Exists(Path.Combine(d, b))) return Path.Combine(d, b);
        }
        return null;
    }

    static string Gpu()
    {
        try { return File.ReadAllText(Path.Combine(data, "gpu.txt")).Contains("low") ? "low" : "high"; } catch (IOException) { return "high"; }
    }

    static string Here() { return "http://127.0.0.1:" + port + "/index.html"; }

    static Process Open(string url)
    {
        string exe = Browser();
        if (exe == null) { Process.Start(url); return null; }
        string gpu = Gpu() == "low" ? "--force_low_power_gpu --force-low-power-gpu" : "--force_high_performance_gpu --force-high-performance-gpu";
        ProcessStartInfo s = new ProcessStartInfo(exe, "--user-data-dir=\"" + Path.Combine(data, "browser") + "\" " + gpu + " --no-first-run --no-default-browser-check --start-maximized --app=" + url);
        s.UseShellExecute = false;
        return game = Process.Start(s);
    }

    /* пока окно игры открыто, программа работает. Edge после закрытия окна остаётся висеть в фоне: даём ему семь секунд
       дописать прогресс и завершаем. Это браузер с отдельной папкой игры, обычный Edge или Chrome не трогаем.
       Файл lockfile браузер держит в своей папке, пока работает: по нему видно, что окно открыто в другом его процессе */
    static void Wait(Process p)
    {
        if (p != null)
        {
            bool seen = false; DateTime gone = DateTime.MinValue;
            while (!p.WaitForExit(700))
            {
                p.Refresh(); if (p.MainWindowHandle != IntPtr.Zero) { seen = true; gone = DateTime.MinValue; continue; }
                if (!seen) continue; if (gone == DateTime.MinValue) gone = DateTime.Now;
                if ((DateTime.Now - gone).TotalSeconds > 7) { try { p.Kill(); } catch (Exception) { } }
            }
            if (again) return;
            string open = Path.Combine(data, "browser", "lockfile"); do Thread.Sleep(700); while (File.Exists(open) && !again); return;
        }
        MessageBox.Show("Игра открыта в браузере. Когда закончите играть, нажмите ОК.", Name, MessageBoxButtons.OK, MessageBoxIcon.Information);
    }

    /* ---------- раздача файлов ---------- */
    static bool Ours(int p)
    {
        try { HttpWebRequest r = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:" + p + "/_who"); r.Timeout = 1500; r.Proxy = null; using (WebResponse a = r.GetResponse()) using (StreamReader s = new StreamReader(a.GetResponseStream())) return s.ReadToEnd() == Mark; }
        catch (Exception) { return false; }
    }

    static void Serve(TcpListener web)
    {
        while (true)
        {
            TcpClient c; try { c = web.AcceptTcpClient(); } catch (Exception) { return; }
            ThreadPool.QueueUserWorkItem(delegate { try { using (c) Answer(c); } catch (Exception) { } });
        }
    }

    static readonly Dictionary<string, string> Types = new Dictionary<string, string> {
        { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".css", "text/css; charset=utf-8" }, { ".json", "application/json; charset=utf-8" },
        { ".glb", "model/gltf-binary" }, { ".webp", "image/webp" }, { ".jpg", "image/jpeg" }, { ".md", "text/plain; charset=utf-8" } };

    static void Answer(TcpClient c)
    {
        c.ReceiveTimeout = c.SendTimeout = 30000; c.NoDelay = true;
        NetworkStream n = c.GetStream(); StreamReader r = new StreamReader(n, Encoding.ASCII, false, 4096, true);
        string first = r.ReadLine(); if (first == null) return;
        string host = "", origin = null, line; int left = 200;
        while (!string.IsNullOrEmpty(line = r.ReadLine()) && left-- > 0)
        {
            int i = line.IndexOf(':'); if (i < 0) continue; string k = line.Substring(0, i).ToLowerInvariant(), v = line.Substring(i + 1).Trim();
            if (k == "host") host = v; else if (k == "origin") origin = v;
        }
        string[] q = first.Split(' '); if (q.Length < 2) return;
        string me = "127.0.0.1:" + port, method = q[0], path = q[1], query = ""; int z = path.IndexOf('?'); if (z >= 0) { query = path.Substring(z + 1); path = path.Substring(0, z); }
        if (host != me) { Say(n, "403 Forbidden", "нет"); return; }              // чужие страницы сюда не достучатся
        if (path == "/_who") { Say(n, "200 OK", Mark); return; }
        if (path == "/_gpu")                                                     // выбор видеокарты из настроек игры
        {
            if (method != "POST") { Say(n, "200 OK", Gpu()); return; }
            if (origin != null && origin != "http://" + me || query != "v=low" && query != "v=high") { Say(n, "403 Forbidden", "нет"); return; }
            File.WriteAllText(Path.Combine(data, "gpu.txt"), query.Substring(2)); Say(n, "200 OK", "ok"); Reopen(); return;
        }
        if (method != "GET" && method != "HEAD") { Say(n, "405 Method Not Allowed", "нет"); return; }
        string name = Uri.UnescapeDataString(path).TrimStart('/').Replace('/', '\\'); if (name.Length == 0) name = "index.html";
        string f; try { f = Path.GetFullPath(root + name); } catch (Exception) { Say(n, "404 Not Found", "нет"); return; }
        if (!f.StartsWith(root, StringComparison.OrdinalIgnoreCase) || !File.Exists(f)) { Say(n, "404 Not Found", "нет"); return; }
        string type; if (!Types.TryGetValue(Path.GetExtension(f).ToLowerInvariant(), out type)) type = "application/octet-stream";
        using (FileStream s = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
        {
            Head(n, "200 OK", type, s.Length); if (method == "HEAD") return;
            byte[] b = new byte[65536]; int k; while ((k = s.Read(b, 0, b.Length)) > 0) n.Write(b, 0, k);
        }
    }

    static void Head(NetworkStream n, string code, string type, long len)
    {
        byte[] b = Encoding.ASCII.GetBytes("HTTP/1.1 " + code + "\r\nContent-Type: " + type + "\r\nContent-Length: " + len + "\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n"); n.Write(b, 0, b.Length);
    }

    static void Say(NetworkStream n, string code, string text) { byte[] b = Encoding.UTF8.GetBytes(text); Head(n, code, "text/plain; charset=utf-8", b.Length); n.Write(b, 0, b.Length); }

    /* другую видеокарту браузер берёт только при запуске: закрываем окно по-хорошему, чтобы прогресс сохранился, и открываем снова */
    static void Reopen()
    {
        Process p = game; if (p == null) return; again = true;
        Thread t = new Thread(delegate() { Thread.Sleep(1200); try { p.Refresh(); if (!p.HasExited && !p.CloseMainWindow()) again = false; } catch (Exception) { again = false; } }); t.IsBackground = true; t.Start();
    }
}
