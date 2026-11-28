import QRCode from "qrcode";
import supabase from "./supabase";

const normalizeUrl = (url) => {
  if (!url) return url;

  const {orignal_url, ...fields} = url;
  return {
    ...fields,
    original_url: fields.original_url || orignal_url,
  };
};

export async function getUrls(user_id) {
  let {data, error} = await supabase
    .from("urls")
    .select("*")
    .eq("user_id", user_id);

  if (error) {
    console.error(error);
    throw new Error("Unable to load URLs");
  }

  return data.map(normalizeUrl);
}

export async function getUrl({id, user_id}) {
  const {data, error} = await supabase
    .from("urls")
    .select("*")
    .eq("id", id)
    .eq("user_id", user_id)
    .single();

  if (error) {
    console.error(error);
    throw new Error("Short Url not found");
  }

  return normalizeUrl(data);
}

export async function getLongUrl(id) {
  let {data, error} = await supabase
    .from("urls")
    .select("id, orignal_url")
    .eq("short_url", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching short link:", error);
    throw new Error("Unable to load this short link.");
  }

  if (data) return normalizeUrl(data);

  const customLink = await supabase
    .from("urls")
    .select("id, orignal_url")
    .eq("custom_url", id)
    .maybeSingle();

  if (customLink.error) {
    console.error("Error fetching custom short link:", customLink.error);
    throw new Error("Unable to load this short link.");
  }

  return normalizeUrl(customLink.data);
}

export async function createUrl({title, longUrl, customUrl, user_id}) {
  const short_url = Math.random().toString(36).substr(2, 6);
  const shortCode = customUrl || short_url;
  const qr = await QRCode.toDataURL(
    `${window.location.origin}/${shortCode}`,
  );

  const {data, error} = await supabase
    .from("urls")
    .insert([
      {
        title,
        user_id,
        orignal_url: longUrl,
        custom_url: customUrl || null,
        short_url,
        qr,
      },
    ])
    .select();

  if (error) {
    console.error("Error creating short URL:", error);
    throw new Error(error.message || "Error creating short URL");
  }

  return data.map(normalizeUrl);
}

export async function deleteUrl(id) {
  const {data, error} = await supabase.from("urls").delete().eq("id", id);

  if (error) {
    console.error(error);
    throw new Error("Unable to delete Url");
  }

  return data;
}