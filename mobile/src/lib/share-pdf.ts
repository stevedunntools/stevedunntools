import { Platform } from "react-native";
import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

/**
 * Turn a report page (HTML from report-html.ts) into a PDF and open the
 * phone's share sheet. In the browser preview there is no share sheet, so the
 * page opens in a new tab instead, where it can be checked or printed.
 */
export async function shareHtmlAsPdf(html: string, fileName: string): Promise<boolean> {
  try {
    if (Platform.OS === "web") {
      const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      return window.open(url, "_blank") !== null;
    }
    // iPhone ignores the page margins set in the page's own styles, so they are given here too (54pt = 0.75in).
    const printed = await Print.printToFileAsync({ html, margins: { top: 54, right: 54, bottom: 54, left: 54 } });
    // Give the file a readable name; if that fails, share it under the name it was given.
    let uri = printed.uri;
    try {
      const named = new File(Paths.cache, fileName);
      if (named.exists) named.delete();
      await new File(printed.uri).move(named);
      uri = named.uri;
    } catch {
      uri = printed.uri;
    }
    await Sharing.shareAsync(uri, Platform.OS === "android" ? { mimeType: "application/pdf" } : {});
    return true;
  } catch {
    return false;
  }
}
