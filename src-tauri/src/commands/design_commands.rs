use crate::db::Database;
use crate::models::{CreateDesign, Design};
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub fn create_design(db: State<'_, Database>, input: CreateDesign) -> Result<Design, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let now = now_str();

    let width = input.width.unwrap_or(1920.0);
    let height = input.height.unwrap_or(1080.0);
    let bg = input.background_color.unwrap_or_else(|| "#ffffff".to_string());

    conn.execute(
        "INSERT INTO designs (id, project_id, name, width, height, background_color, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        rusqlite::params![id, input.project_id, input.name, width, height, bg, now, now],
    )
    .map_err(|e| e.to_string())?;

    Ok(Design {
        id,
        project_id: input.project_id,
        name: input.name,
        width,
        height,
        background_color: bg,
        zoom: 1.0,
        created_at: now.clone(),
        updated_at: now,
        last_edited_by: None,
    })
}

#[tauri::command]
pub fn list_designs(db: State<'_, Database>, project_id: String) -> Result<Vec<Design>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, project_id, name, width, height, background_color, zoom, created_at, updated_at, last_edited_by FROM designs WHERE project_id = ?1 ORDER BY updated_at DESC")
        .map_err(|e| e.to_string())?;

    let rows = stmt
        .query_map(rusqlite::params![project_id], |row| {
            Ok(Design {
                id: row.get(0)?,
                project_id: row.get(1)?,
                name: row.get(2)?,
                width: row.get(3)?,
                height: row.get(4)?,
                background_color: row.get(5)?,
                zoom: row.get(6)?,
                created_at: row.get(7)?,
                updated_at: row.get(8)?,
                last_edited_by: row.get(9)?,
            })
        })
        .map_err(|e| e.to_string())?;

    let mut designs = Vec::new();
    for row in rows {
        designs.push(row.map_err(|e| e.to_string())?);
    }
    Ok(designs)
}

#[tauri::command]
pub fn get_design(db: State<'_, Database>, id: String) -> Result<Design, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, project_id, name, width, height, background_color, zoom, created_at, updated_at, last_edited_by FROM designs WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Design {
                id: row.get(0)?,
                project_id: row.get(1)?,
                name: row.get(2)?,
                width: row.get(3)?,
                height: row.get(4)?,
                background_color: row.get(5)?,
                zoom: row.get(6)?,
                created_at: row.get(7)?,
                updated_at: row.get(8)?,
                last_edited_by: row.get(9)?,
            })
        },
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_design(db: State<'_, Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM designs WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn update_design(
    db: State<'_, Database>,
    id: String,
    name: Option<String>,
    width: Option<f64>,
    height: Option<f64>,
    background_color: Option<String>,
    zoom: Option<f64>,
) -> Result<Design, String> {
    {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;
        let now = now_str();

        if let Some(name) = name {
            conn.execute("UPDATE designs SET name = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![name, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(w) = width {
            conn.execute("UPDATE designs SET width = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![w, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(h) = height {
            conn.execute("UPDATE designs SET height = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![h, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(bg) = background_color {
            conn.execute("UPDATE designs SET background_color = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![bg, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(z) = zoom {
            conn.execute("UPDATE designs SET zoom = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![z, now, id]).map_err(|e| e.to_string())?;
        }
    }

    get_design(db, id)
}

fn now_str() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    format_timestamp(secs)
}

fn format_timestamp(secs: u64) -> String {
    let days = secs / 86400;
    let time_of_day = secs % 86400;
    let hours = time_of_day / 3600;
    let minutes = (time_of_day % 3600) / 60;
    let seconds = time_of_day % 60;

    let mut y = 1970u64;
    let mut remaining = days;
    loop {
        let days_in_year = if is_leap(y) { 366 } else { 365 };
        if remaining < days_in_year {
            break;
        }
        remaining -= days_in_year;
        y += 1;
    }

    let leap = is_leap(y);
    let month_days: [u64; 12] = [
        31,
        if leap { 29 } else { 28 },
        31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
    ];
    let mut m = 0u64;
    for (i, &d) in month_days.iter().enumerate() {
        if remaining < d {
            m = i as u64 + 1;
            break;
        }
        remaining -= d;
    }
    let day = remaining + 1;

    format!(
        "{:04}-{:02}-{:02}T{:02}:{:02}:{:02}",
        y, m, day, hours, minutes, seconds
    )
}

fn is_leap(y: u64) -> bool {
    (y % 4 == 0 && y % 100 != 0) || y % 400 == 0
}
