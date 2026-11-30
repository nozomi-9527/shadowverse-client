import React from "react";
import { Link } from "react-router-dom";
import LegalPage from "../components/ui/LegalPage";

const DISCORD_URL =
  "https://discord.gg/shadowverse-evolve-tcg-community-928746294384677004";

export default function Privacy() {
  return (
    <LegalPage title="隐私政策" updated="2026年7月18日">
      <p>
        本隐私政策说明影之诗 Evolve 在线模拟器（以下简称“本服务”）在您使用时会处理哪些信息。简单来说：本服务没有用户账号，我们不会询问您的姓名或电子邮箱，也不会出售任何数据。
      </p>

      <h2>1. 我们处理的信息</h2>
      <p>本服务无需注册。在对局过程中，我们会处理以下信息：</p>
      <ul>
        <li>
          <strong>显示名称（可选）。</strong>
          如果您设置了显示名称，它会在大厅和对局中展示给其他玩家。该名称仅保存在您自己的浏览器中，并在您游戏期间通过我们的游戏服务器中转。
        </li>
        <li>
          <strong>随机会话标识符。</strong>
          您的浏览器会为每个标签页生成一个随机的 ID，以便页面刷新后服务器能将您重新连接到对局。该标识符不与您的身份关联。
        </li>
        <li>
          <strong>对局数据。</strong>
          房间号、卡组内容、对局操作以及对局消息会通过我们的游戏服务器实时中转给您的对手。服务器仅将游戏状态保存在内存中，对局结束或服务器重启后即被丢弃。我们不维护任何玩家或对局的数据库。
        </li>
        <li>
          <strong>使用统计。</strong>
          我们使用 Google Analytics 了解整体流量情况（访问的页面、大致位置、设备类型）。Google Analytics 会设置 Cookie 并获取您的 IP 地址。详见第 3 条。
        </li>
        <li>
          <strong>托管日志。</strong>
          我们的托管服务提供商（网站托管于 Vercel，游戏服务器托管于 Render）在其平台运营过程中可能保留 IP 地址等标准技术日志。
        </li>
      </ul>

      <h2>2. 存储在您设备上的信息</h2>
      <p>
        您构筑的卡组、显示名称以及进行中的对局状态会保存在您浏览器的本地存储（localStorage）和会话存储（sessionStorage）中，以便在页面刷新后仍然保留。这些数据仅保存在您的设备上；您可以随时通过清除浏览器中本站点的站点数据将其删除。
      </p>

      <h2>3. 第三方服务</h2>
      <p>本服务依赖以下第三方：</p>
      <ul>
        <li>
          <strong>Google Analytics</strong>（流量统计）——{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noreferrer"
          >
            Google 隐私政策
          </a>
          。您可以通过{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noreferrer"
          >
            Google Analytics 官方退出浏览器插件
          </a>
          选择退出。
        </li>
        <li>
          <strong>Google Fonts</strong>（网页字体）——您的浏览器会向 Google 的服务器请求字体，此过程涉及您的 IP 地址。
        </li>
        <li>
          <strong>Vercel</strong>（网站托管）与{" "}
          <strong>Render</strong>（游戏服务器托管）。
        </li>
      </ul>
      <p>
        我们不出售、出租或交易任何信息，也不会将其用于广告投放。
      </p>

      <h2>4. 数据保留</h2>
      <p>
        服务器上的对局数据是临时性的，仅在会话期间存于内存中。您浏览器中的数据会一直保留，直到您自行清除。统计数据则按照 Google Analytics 的设置与政策予以保留。
      </p>

      <h2>5. 儿童</h2>
      <p>
        本服务不面向 13 岁以下的儿童，我们也不会有意收集他们的个人信息。除上文所述内容外，本服务不收集任何用户的个人信息。
      </p>

      <h2>6. 您的选择</h2>
      <ul>
        <li>不设置显示名称，直接开始游戏。</li>
        <li>清除浏览器的站点数据，删除所有本地存储的内容。</li>
        <li>按照上文说明屏蔽或退出 Google Analytics。</li>
      </ul>

      <h2>7. 政策变更</h2>
      <p>
        我们可能会不时更新本政策；页面顶部的“最近更新”日期反映了最新修订版本。
      </p>

      <h2>8. 联系方式</h2>
      <p>
        如对隐私相关问题有疑问，可以在我们的{" "}
        <a href={DISCORD_URL} target="_blank" rel="noreferrer">
          社区 Discord 服务器
        </a>
        中提出。另请参阅我们的<Link to="/terms">服务条款</Link>。
      </p>
    </LegalPage>
  );
}
