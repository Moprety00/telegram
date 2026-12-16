using System;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

sealed class Riftline : Form
{
    readonly WebView2 game = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.Black };

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        Application.Run(new Riftline());
    }

    Riftline()
    {
        Text = "RIFTLINE — Порт Солис";
        BackColor = Color.Black;
        MinimumSize = new Size(840, 560);
        WindowState = FormWindowState.Maximized;
        Controls.Add(game);
        Shown += Launch;
    }

    async void Launch(object sender, EventArgs args)
    {
        try
        {
            string path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "RIFTLINE.html");
            if (!File.Exists(path)) throw new FileNotFoundException("Распакуй архив целиком.");
            string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Riftline", "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(null, profile);
            await game.EnsureCoreWebView2Async(environment);
            var core = game.CoreWebView2;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.ContainsFullScreenElementChanged += (source, change) => {
                WindowState = FormWindowState.Normal;
                FormBorderStyle = core.ContainsFullScreenElement ? FormBorderStyle.None : FormBorderStyle.Sizable;
                WindowState = FormWindowState.Maximized;
            };
            game.Source = new Uri(path);
            game.Focus();
        }
        catch (Exception error)
        {
            MessageBox.Show("Не удалось открыть игру. Проверь наличие Microsoft Edge WebView2 Runtime или открой RIFTLINE.html в браузере.\n\n" + error.Message,
                            Text, MessageBoxButtons.OK, MessageBoxIcon.Warning);
            Close();
        }
    }
}
