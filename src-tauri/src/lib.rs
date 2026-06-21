use tauri::{Manager, LogicalPosition, LogicalSize};
use tauri_plugin_store::StoreExt;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            let window = app.get_webview_window("main").unwrap();

            let monitor = window.current_monitor()?.unwrap();
            let screen_physical = monitor.size();
            let scale = monitor.scale_factor();

            let win_w = 400.0_f64;
            let win_h = 140.0_f64;
            let taskbar_h = 48.0_f64;
            let margin = 8.0_f64;

            // Convert screen physical pixels to logical pixels
            let screen_w = screen_physical.width as f64 / scale;
            let screen_h = screen_physical.height as f64 / scale;

            let default_x = screen_w - win_w - margin;
            let default_y = screen_h - win_h - taskbar_h - margin;

            // Check saved window position
            let store = app.store("barzerk-save.json")?;
            let saved_pos: Option<(f64, f64)> = store
                .get("windowPosition")
                .and_then(|v| serde_json::from_value(v).ok());

            let (pos_x, pos_y) = saved_pos.unwrap_or((default_x, default_y));

            window.set_size(LogicalSize::new(win_w, win_h))?;
            window.set_position(LogicalPosition::new(pos_x, pos_y))?;
            window.set_always_on_top(true)?;
            window.show()?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
