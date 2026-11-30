// 主页右侧角色立绘可选图片。
import galmieux from "../assets/wallpapers/Galmieux.png";
import viridia from "../assets/wallpapers/viridia.png";
import piercye from "../assets/wallpapers/piercye.png";
import kuon from "../assets/wallpapers/Kuon.png";
import korwa from "../assets/wallpapers/Korwa.png";
import tsubaki from "../assets/wallpapers/Tsubaki.png";
import grimnir from "../assets/wallpapers/Grimnir.png";
import jeanne from "../assets/wallpapers/Jeanne.png";
import arisanna from "../assets/wallpapers/arisanna.png";
import diao from "../assets/wallpapers/diao.png";
import ga from "../assets/wallpapers/ga.png";
import kongming from "../assets/wallpapers/kongming.png";
import lorraine from "../assets/wallpapers/lorraine.png";
import merlin from "../assets/wallpapers/merlin.png";
import nico from "../assets/wallpapers/nico.png";

export const HOME_BACKGROUNDS = [
  { key: "galmieux", label: "加尔缪", src: galmieux },
  { key: "tsubaki", label: "椿", src: tsubaki },
  { key: "kuon", label: "库恩", src: kuon },
  { key: "korwa", label: "科尔瓦", src: korwa },
  { key: "viridia", label: "薇莉迪亚", src: viridia },
  { key: "grimnir", label: "格里姆尼尔", src: grimnir },
  { key: "piercye", label: "皮尔榭", src: piercye },
  { key: "jeanne", label: "贞德", src: jeanne },
  { key: "arisanna", label: "阿里桑娜", src: arisanna },
  { key: "diao", label: "貂蝉", src: diao },
  { key: "kongming", label: "孔明", src: kongming },
  { key: "lorraine", label: "洛兰", src: lorraine },
  { key: "merlin", label: "梅林", src: merlin },
  { key: "nico", label: "妮可", src: nico },
  { key: "ga", label: "GA", src: ga },
];

/** 主页立绘：设置里选了就用它，否则返回 null（沿用随机立绘）。 */
export function resolveHomeLeader(settings) {
  if (!settings) return null;
  if (settings.homeBackground === "custom" && settings.customBackground) {
    return settings.customBackground;
  }
  const found = HOME_BACKGROUNDS.find((b) => b.key === settings.homeBackground);
  return found ? found.src : null;
}