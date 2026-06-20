import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mabctrpofeyqlqnhyyqc.supabase.co";
const supabaseKey = "XHIpQziF3AHDgyOe";

const supabase = createClient(supabaseUrl, supabaseKey);

const BUCKET = "course-assets";

async function setup() {
  const { data: existing, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    console.error("Failed to list buckets:", listError.message);
    console.log("The provided key may not have sufficient permissions.");
    console.log("Try using the service_role key from Supabase Dashboard > Settings > API.");
    process.exit(1);
  }

  const bucketExists = existing?.some((b) => b.name === BUCKET);
  if (bucketExists) {
    console.log(`Bucket "${BUCKET}" already exists.`);
  } else {
    const { error: createError } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: 52428800, // 50MB
    });
    if (createError) {
      console.error("Failed to create bucket:", createError.message);
      process.exit(1);
    }
    console.log(`Bucket "${BUCKET}" created successfully.`);
  }

  console.log("Storage setup complete!");
}

setup();
