use crate::db::Database;
use crate::models::{CreateLayer, Layer, UpdateLayer};
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub fn create_layer(db: State<'_, Database>, input: CreateLayer) -> Result<Layer, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    let now = now_str();

    let x = input.x.unwrap_or(0.0);
    let y = input.y.unwrap_or(0.0);
    let width = input.width.unwrap_or(100.0);
    let height = input.height.unwrap_or(100.0);

    // Get next z_index
    let max_z: i32 = conn
        .query_row(
            "SELECT COALESCE(MAX(z_index), -1) FROM layers WHERE design_id = ?1",
            rusqlite::params![input.design_id],
            |row| row.get(0),
        )
        .unwrap_or(-1);
    let z_index = max_z + 1;

    conn.execute(
        "INSERT INTO layers (id, design_id, name, layer_type, x, y, width, height, fill_color, stroke_color, properties, z_index, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)",
        rusqlite::params![id, input.design_id, input.name, input.layer_type, x, y, width, height, input.fill_color, input.stroke_color, input.properties, z_index, now, now],
    )
    .map_err(|e| e.to_string())?;

    Ok(Layer {
        id,
        design_id: input.design_id,
        name: input.name,
        layer_type: input.layer_type,
        x,
        y,
        width,
        height,
        rotation: 0.0,
        opacity: 1.0,
        fill_color: input.fill_color,
        stroke_color: input.stroke_color,
        stroke_width: 0.0,
        visible: true,
        locked: false,
        z_index,
        properties: input.properties,
        created_at: now.clone(),
        updated_at: now,
    })
}

#[tauri::command]
pub fn list_layers(db: State<'_, Database>, design_id: String) -> Result<Vec<Layer>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, design_id, name, layer_type, x, y, width, height, rotation, opacity, fill_color, stroke_color, stroke_width, visible, locked, z_index, properties, created_at, updated_at FROM layers WHERE design_id = ?1 ORDER BY z_index ASC")
        .map_err(|e| e.to_string())?;

    let rows = stmt
        .query_map(rusqlite::params![design_id], |row| {
            Ok(Layer {
                id: row.get(0)?,
                design_id: row.get(1)?,
                name: row.get(2)?,
                layer_type: row.get(3)?,
                x: row.get(4)?,
                y: row.get(5)?,
                width: row.get(6)?,
                height: row.get(7)?,
                rotation: row.get(8)?,
                opacity: row.get(9)?,
                fill_color: row.get(10)?,
                stroke_color: row.get(11)?,
                stroke_width: row.get(12)?,
                visible: row.get::<_, i32>(13)? != 0,
                locked: row.get::<_, i32>(14)? != 0,
                z_index: row.get(15)?,
                properties: row.get(16)?,
                created_at: row.get(17)?,
                updated_at: row.get(18)?,
            })
        })
        .map_err(|e| e.to_string())?;

    let mut layers = Vec::new();
    for row in rows {
        layers.push(row.map_err(|e| e.to_string())?);
    }
    Ok(layers)
}

#[tauri::command]
pub fn get_layer(db: State<'_, Database>, id: String) -> Result<Layer, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, design_id, name, layer_type, x, y, width, height, rotation, opacity, fill_color, stroke_color, stroke_width, visible, locked, z_index, properties, created_at, updated_at FROM layers WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Layer {
                id: row.get(0)?,
                design_id: row.get(1)?,
                name: row.get(2)?,
                layer_type: row.get(3)?,
                x: row.get(4)?,
                y: row.get(5)?,
                width: row.get(6)?,
                height: row.get(7)?,
                rotation: row.get(8)?,
                opacity: row.get(9)?,
                fill_color: row.get(10)?,
                stroke_color: row.get(11)?,
                stroke_width: row.get(12)?,
                visible: row.get::<_, i32>(13)? != 0,
                locked: row.get::<_, i32>(14)? != 0,
                z_index: row.get(15)?,
                properties: row.get(16)?,
                created_at: row.get(17)?,
                updated_at: row.get(18)?,
            })
        },
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_layer(db: State<'_, Database>, id: String, input: UpdateLayer) -> Result<Layer, String> {
    let now = now_str();

    {
        let conn = db.conn.lock().map_err(|e| e.to_string())?;

        if let Some(v) = input.name {
            conn.execute("UPDATE layers SET name = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.x {
            conn.execute("UPDATE layers SET x = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.y {
            conn.execute("UPDATE layers SET y = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.width {
            conn.execute("UPDATE layers SET width = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.height {
            conn.execute("UPDATE layers SET height = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.rotation {
            conn.execute("UPDATE layers SET rotation = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.opacity {
            conn.execute("UPDATE layers SET opacity = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.fill_color {
            conn.execute("UPDATE layers SET fill_color = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.stroke_color {
            conn.execute("UPDATE layers SET stroke_color = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.stroke_width {
            conn.execute("UPDATE layers SET stroke_width = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.visible {
            let val: i32 = if v { 1 } else { 0 };
            conn.execute("UPDATE layers SET visible = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![val, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.locked {
            let val: i32 = if v { 1 } else { 0 };
            conn.execute("UPDATE layers SET locked = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![val, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.z_index {
            conn.execute("UPDATE layers SET z_index = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
        if let Some(v) = input.properties {
            conn.execute("UPDATE layers SET properties = ?1, updated_at = ?2 WHERE id = ?3", rusqlite::params![v, now, id]).map_err(|e| e.to_string())?;
        }
    }

    get_layer(db, id)
}

#[tauri::command]
pub fn delete_layer(db: State<'_, Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM layers WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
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
