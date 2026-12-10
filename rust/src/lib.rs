//! Canonical JSON and SHA-256 for the integer-only Qevane v1 subset.
//! This deliberately rejects floats, unsafe integers and invalid Unicode.
use serde_json::Value;
use sha2::{Digest, Sha256};

const MAX_SAFE: i64 = 9_007_199_254_740_991;

pub fn canonical(value: &Value) -> Result<String, String> {
    fn visit(v: &Value, depth: usize) -> Result<String, String> {
        if depth > 128 { return Err("JSON nesting limit exceeded".into()); }
        match v {
            Value::Null | Value::Bool(_) | Value::String(_) =>
                serde_json::to_string(v).map_err(|e| e.to_string()),
            Value::Number(n) => {
                let i = n.as_i64().ok_or("Only safe integer quantities are supported")?;
                if !(-MAX_SAFE..=MAX_SAFE).contains(&i) {
                    return Err("Unsafe integer quantity".into());
                }
                Ok(i.to_string())
            }
            Value::Array(a) => {
                let items = a.iter().map(|x| visit(x, depth+1)).collect::<Result<Vec<_>,_>>()?;
                Ok(format!("[{}]", items.join(",")))
            }
            Value::Object(o) => {
                let mut keys: Vec<_> = o.keys().collect();
                keys.sort_by(|a,b| a.encode_utf16().cmp(b.encode_utf16()));
                let mut items = Vec::with_capacity(keys.len());
                for k in keys {
                    let key = serde_json::to_string(k).map_err(|e| e.to_string())?;
                    items.push(format!("{}:{}", key, visit(&o[k], depth+1)?));
                }
                Ok(format!("{{{}}}", items.join(",")))
            }
        }
    }
    visit(value, 0)
}

pub fn digest(value: &Value) -> Result<String, String> {
    let bytes = canonical(value)?;
    Ok(format!("{:x}", Sha256::digest(bytes.as_bytes())))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[test]
    fn matches_shared_reference_capsule() {
        let reference: Value = serde_json::from_str(include_str!("../fixtures/capsule.json")).unwrap();
        assert_eq!(digest(&reference["payload"]).unwrap(), reference["integrity"].as_str().unwrap());
    }
    #[test]
    fn sorts_by_utf16_not_unicode_scalar_order() {
        let v = json!({"\u{e000}": 1, "\u{10000}": 2});
        assert_eq!(canonical(&v).unwrap(), "{\"\u{10000}\":2,\"\u{e000}\":1}");
    }
    #[test]
    fn rejects_numbers_outside_subset() {
        assert!(canonical(&json!(0.5)).is_err());
        assert!(canonical(&json!(9_007_199_254_740_992_i64)).is_err());
        assert_eq!(canonical(&json!(-42)).unwrap(), "-42");
    }
    #[test]
    fn mutation_changes_digest() {
        let a = json!({"b":[1,2],"a":true});
        let b = json!({"a":true,"b":[1,3]});
        assert_ne!(digest(&a).unwrap(),digest(&b).unwrap());
    }
}
