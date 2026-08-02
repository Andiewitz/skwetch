mod commands;
mod db;
mod models;

use commands::workspace_commands::*;
use commands::project_commands::*;
use commands::design_commands::*;
use commands::layer_commands::*;
use db::Database;
use std::path::PathBuf;
use base64::Engine;

#[tauri::command]
fn save_png(data_url: String, suggested_name: String) -> Result<String, String> {
    let base64_data = data_url
        .split(",")
        .nth(1)
        .ok_or("Invalid data URL")?;

    let bytes = base64::engine::general_purpose::STANDARD
        .decode(base64_data)
        .map_err(|e| format!("Base64 decode error: {}", e))?;

    let dialog = rfd::FileDialog::new()
        .set_title("Save PNG")
        .add_filter("PNG Image", &["png"])
        .set_file_name(&suggested_name);

    let path = dialog.save_file().ok_or("Save cancelled")?;

    std::fs::write(&path, &bytes).map_err(|e| format!("Write error: {}", e))?;

    Ok(path.to_string_lossy().to_string())
}

#[tauri::command]
fn save_jpeg(data_url: String, suggested_name: String) -> Result<String, String> {
    let base64_data = data_url
        .split(",")
        .nth(1)
        .ok_or("Invalid data URL")?;

    let bytes = base64::engine::general_purpose::STANDARD
        .decode(base64_data)
        .map_err(|e| format!("Base64 decode error: {}", e))?;

    let dialog = rfd::FileDialog::new()
        .set_title("Save JPEG")
        .add_filter("JPEG Image", &["jpg", "jpeg"])
        .set_file_name(&suggested_name);

    let path = dialog.save_file().ok_or("Save cancelled")?;

    std::fs::write(&path, &bytes).map_err(|e| format!("Write error: {}", e))?;

    Ok(path.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let db_path = get_db_path();
    let database = Database::new(db_path).expect("failed to initialize database");

    tauri::Builder::default()
        .manage(database)
        .invoke_handler(tauri::generate_handler![
            create_workspace,
            list_workspaces,
            get_workspace,
            delete_workspace,
            create_project,
            list_projects,
            get_project,
            delete_project,
            update_project,
            create_design,
            list_designs,
            get_design,
            delete_design,
            update_design,
            create_layer,
            list_layers,
            get_layer,
            update_layer,
            delete_layer,
            save_png,
            save_jpeg,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

fn get_db_path() -> PathBuf {
    let home = dirs::home_dir().unwrap_or_else(|| PathBuf::from("."));
    home.join(".skwetch").join("skwetch.db")
}
