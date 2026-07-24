mod commands;
mod db;
mod models;

use commands::workspace_commands::*;
use commands::project_commands::*;
use commands::design_commands::*;
use commands::layer_commands::*;
use db::Database;
use std::path::PathBuf;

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
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

fn get_db_path() -> PathBuf {
    let home = dirs::home_dir().unwrap_or_else(|| PathBuf::from("."));
    home.join(".skwetch").join("skwetch.db")
}
