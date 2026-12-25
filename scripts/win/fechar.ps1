# Fecha as janelas visíveis de um processo como quem carrega no X (WM_CLOSE) e diz quais encontrou.
param([int]$Id)
Add-Type @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public class J {
  delegate bool F(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(F f, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  public static List<string> Fecha(uint id) {
    var o = new List<string>();
    EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); if (p != id) return true;
      var t = new StringBuilder(200); GetWindowText(h, t, 200); var c = new StringBuilder(200); GetClassName(h, c, 200); bool v = IsWindowVisible(h);
      bool x = v && c.ToString().StartsWith("Chrome_WidgetWin"); if (x) PostMessage(h, 0x0010, IntPtr.Zero, IntPtr.Zero);
      o.Add((x ? "FECHAR " : "") + c + " | " + t + " | visivel=" + v); return true; }, IntPtr.Zero);
    return o;
  }
}
"@
[J]::Fecha($Id)
