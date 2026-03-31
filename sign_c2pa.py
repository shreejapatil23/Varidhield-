import sys
import json

def sign_asset(input_path, output_path):
    print(f"Preparing to sign {input_path} with Veridex Authority credentials...")
    try:
        import c2pa
        
        # This is a general representation of signing using c2pa-python bindings
        sign_config = {
            "claim_generator": "Veridex Sentinel Core",
            "assertions": [
                {
                    "label": "c2pa.actions",
                    "data": {
                        "actions": [
                            {
                                "action": "c2pa.created"
                            }
                        ]
                    }
                }
            ]
        }
        
        # c2pa.sign_file might vary depending on exact SDK version, 
        # but this follows the prompt's implied logic structure
        c2pa.sign_file(
            input_path,
            output_path,
            "certs.pem",
            "private.key",
            json.dumps(sign_config),
            "forensic_data_dir"
        )
        print(f"✅ Successfully signed {input_path} -> {output_path}")
        print("   -> Attached: private.key & certs.pem")
    except ImportError:
        print("❌ Error: c2pa python module is not installed.")
        print("   -> Run: pip install c2pa-python")
    except Exception as e:
        print(f"❌ Signing failed: {e}")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python sign_c2pa.py <input_image> <output_image>")
        sys.exit(1)
        
    sign_asset(sys.argv[1], sys.argv[2])
