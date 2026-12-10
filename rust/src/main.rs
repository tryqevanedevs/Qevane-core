use std::io::{self, Read};
fn main() {
    let result = (|| -> Result<(), String> {
        let mut raw = String::new();
        io::stdin().take(2_097_153).read_to_string(&mut raw).map_err(|e| e.to_string())?;
        if raw.len() > 2_097_152 { return Err("Input exceeds 2 MiB".into()); }
        let value: serde_json::Value = serde_json::from_str(&raw).map_err(|e| e.to_string())?;
        println!("{}", qevane_integrity::digest(&value)?);
        Ok(())
    })();
    if let Err(message) = result { eprintln!("{message}"); std::process::exit(1); }
}
