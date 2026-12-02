import { useState, useEffect } from "react";
import Plugins from "../../extensions/index.jsx";
import UploadTask from "../../library/components/Upload/Task.jsx";
import Library from "../../library/index.jsx";
import Sidebar from "./Sidebar.jsx";
import ChatComposer from "../../chat/ChatComposer/index.jsx";
import { Icon } from "../../../components/base/Icon/index.jsx";
import ChatSession, { buildAgentReply } from "../../chat/ChatSession/index.jsx";
import { CAPABILITIES, CODE_CAPABILITIES } from "../../shared/constants/chatWorkspace.js";
import "./index.css";



export default function ChatWorkspace() {
  // 会话消息列表：为空 → 欢迎页；非空 → 会话页（消息流 + 工作流）
  const [uploadTasks,setUploadTasks]=useState([]);
  const startUpload=(entries,onComplete,onResult)=>setUploadTasks(tasks=>[...tasks,{id:Date.now()+Math.random(),entries,onComplete,onResult}]);
  const [extensionPrompt, setExtensionPrompt] = useState("");
  const [libraryReference, setLibraryReference] = useState(null);
  const previewFrame = new URLSearchParams(window.location.search).get("frame") || document.querySelector('meta[name="agentbox-preview-frame"]')?.content;
  const completedPreview = previewFrame === "single-completed";
  const [activePage, setActivePage] = useState(() => completedPreview ? "chat" : new URLSearchParams(window.location.search).get("page") === "chat" ? "chat" : new URLSearchParams(window.location.search).get("page") === "plugin" ? "plugin" : "library");
  const [workspaceMode, setWorkspaceMode] = useState("office");
  // Keep each workspace conversation separate when switching modes.
  const [conversations, setConversations] = useState(() => {
    if (!completedPreview) return { office: [], code: [] };
    const payload = { text: "请结合最近的讨论内容，生成 When2meet 项目汇报演示。", meta: { modeId: "single" }, files: [], chips: [] };
    return { office: [
      { ...payload, id: "static-user", role: "user" },
      { id: "static-agent", role: "agent", blocks: buildAgentReply(payload).blocks, meta: payload.meta, completedPreview: true }
    ], code: [] };
  });
  const messages = conversations[workspaceMode];
  const setMessages = (next) => setConversations((previous) => ({
    ...previous,
    [workspaceMode]: typeof next === "function" ? next(previous[workspaceMode]) : next,
  }));
  const isCode = workspaceMode === "code";
  /* 会话标题与标识(首条用户消息):会话开始时由侧栏在首个项目下创建「新对话」子节点并同步标题 */
  const firstMsg = messages.length > 0 ? messages[0] : null;
  const sessionTitle = firstMsg && firstMsg.text ? firstMsg.text : null;
  const sessionId = firstMsg ? firstMsg.id : null;
  const capabilities = isCode ? CODE_CAPABILITIES : CAPABILITIES;
  const inSession = messages.length > 0;
  // 会话创建时的模式:传给会话页输入框,使其显示与会话一致的模式(蜂群会话 → 蜂群模式)
  const sessionModeId =
    inSession && messages[0].meta && messages[0].meta.modeId === "swarm"
      ? "swarm"
      : "single";

  // 生成中标记 + 停止信号（点击停止按钮时递增，AgentRun 感知后跳到结尾）
  const [generating, setGenerating] = useState(false);
  const [stopGen, setStopGen] = useState(0);

  // 蜂群群聊模式:右侧 SwarmPanel 处于群聊(辩论)页签时,
  // 左侧输入框的发送只向右侧追加聊天内容,左侧会话流不变
  const [swarmChatMode, setSwarmChatMode] = useState(false);
  const [swarmChat, setSwarmChat] = useState([]);
  const pushSwarmChat = (item) => setSwarmChat((list) => [...list, item]);
  // 离开会话页(重置/切工作台)时复位群聊模式与追加消息
  useEffect(() => {
    if (!inSession) {
      setSwarmChatMode(false);
      setSwarmChat([]);
    }
  }, [inSession]);

  // 发送：追加一条用户消息，并构造一次流式生成 + 授权等待的 Agent 回复
  const handleSend = (payload) => {
    // 蜂群群聊模式:仅右侧 SwarmPanel 追加聊天,左侧不变
    if (swarmChatMode) {
      const ts = Date.now();
      pushSwarmChat({
        id: "uc-" + ts,
        role: "user_123",
        avatar: "../视觉素材/client-小鸟更新/workbench-avatar.png",
        time: "2026/06/20 13:23",
        paragraphs: [
          "@项目研究专家 再收集一些竞品的UI方案我想看看空闲时间和重合的时间是怎么展示的？",
        ],
        side: "right",
      });
      window.setTimeout(() => {
        pushSwarmChat({
          id: "ac-" + Date.now(),
          role: "项目研究专家",
          avatar: "../assets/images/swarm-avatars/avatar-research.png",
          time: "2026/06/20 13:23",
          paragraphs: [
            "@User_123 收到！我现在按照之前的竞品研究思路去收集相关的设计方案。",
          ],
          side: "left",
        });
      }, 3000);
      return;
    }

    const reply = buildAgentReply(payload);
    const ts = Date.now();
    setGenerating(true);
    setMessages((ms) => [
      ...ms,
      {
        id: "u-" + ts,
        role: "user",
        text: payload.text,
        chips: payload.chips,
        files: payload.files,
        meta: payload.meta,
      },
      {
        id: "a-" + ts,
        role: "agent",
        blocks: reply.blocks,
        failMode: reply.failMode,
        meta: payload.meta,
      },
    ]);
  };

  // 停止生成：递增停止信号，AgentRun 跳到结尾；按钮恢复初始态
  const handleStop = () => {
    setStopGen((n) => n + 1);
    setGenerating(false);
  };

  // 会话消息附件卡片操作:remove 移除附件卡片 / retry 清除失败态(模拟重试成功)
  const handleFileAction = (msgId, fileId, kind) => {
    setMessages((ms) =>
      ms.map((m) => {
        if (m.id !== msgId || !m.files) return m;
        if (kind === "remove") {
          return { ...m, files: m.files.filter((f) => f.id !== fileId) };
        }
        return { ...m, files: m.files.map((f) => (f.id === fileId ? { ...f, failed: false } : f)) };
      })
    );
  };

  return (
    <div className="cw-page">
      <div className="ab-upload-tasks">{uploadTasks.map(task=><UploadTask key={task.id} entries={task.entries} onComplete={task.onComplete} onResult={task.onResult} onClose={()=>setUploadTasks(tasks=>tasks.filter(item=>item.id!==task.id))}/>)}</div>
      <Sidebar activePage={activePage} mode={workspaceMode} onNavigate={(id) => {
        if (id === "new-chat") {
          setMessages([]);
          setExtensionPrompt("");
          setLibraryReference(null);
          setGenerating(false);
          setStopGen(value => value + 1);
          setSwarmChatMode(false);
          setSwarmChat([]);
        }
        setActivePage(id === "library" || id === "plugin" ? id : "chat");
      }} onModeChange={setWorkspaceMode} sessionTitle={sessionTitle} sessionId={sessionId} />
      <main data-workspace={workspaceMode} className={"cw-main" + (activePage === "library" || activePage === "plugin" ? " cw-main--library" : inSession ? " cw-main--session" : "")}>
        <div style={{display:activePage==="library"?"contents":"none"}}><Library onUpload={startUpload} onGetRelated={fileId=>Object.entries(conversations).filter(([,items])=>items.some(message=>message.files?.some(file=>file.libraryFileId===fileId))).map(([mode,items])=>({id:mode,title:items[0]?.text || '新对话',open:()=>{setWorkspaceMode(mode);setActivePage('chat');}}))} onCreateChat={file=>{setLibraryReference(file || null);setMessages([]);setGenerating(false);setStopGen(value=>value+1);setActivePage("chat");}} /></div>
        {activePage === "plugin" ? <Plugins onTry={item => {setExtensionPrompt(`请使用「${item.name}」（/${item.identifier}）帮我：`);setLibraryReference(null);setMessages([]);setGenerating(false);setStopGen(value => value + 1);setActivePage("chat");}} /> : activePage === "library" ? null : inSession ? (
          /* ---- 会话页：顶栏 + 消息流 + 底部输入 ---- */
          <ChatSession
            messages={messages}
            onReset={() => setMessages([])}
            onGeneratingChange={setGenerating}
            stopGen={stopGen}
            swarmExtraChat={swarmChat}
            onSwarmViewChange={setSwarmChatMode}
            onFileAction={handleFileAction}
            composer={
              <ChatComposer
                onSend={handleSend}
                chatMode
                isGenerating={generating}
                onStop={handleStop}
                modeId={sessionModeId}
              />
            }
          />
        ) : (
          /* ---- 欢迎页：Hero + 居中输入框 + 快捷能力胶囊 ---- */
          <>
            <div className="cw-hero">
              <img className="cw-hero-slogan"
                src={isCode ? "../视觉素材/client-小鸟更新/slogan-code.png" : "../视觉素材/client-小鸟更新/slogan.png"}
                alt={isCode ? "你的 AI 开发助手" : "你的 AI 办公搭子"} />
              <div className={"cw-hero-mascot " + (isCode ? "cw-hero-mascot--code" : "cw-hero-mascot--office")} aria-hidden="true">
                <video key={workspaceMode} autoPlay loop muted playsInline
                  poster={isCode ? "../视觉素材/client-小鸟更新/首页小鸟/code-dev-v2-poster.jpg" : "../视觉素材/client-小鸟更新/首页小鸟/daily-office-poster.jpg"}
                  src={isCode ? "../视觉素材/client-小鸟更新/首页小鸟/code-dev-v2.mp4" : "../视觉素材/client-小鸟更新/首页小鸟/daily-office.mp4"} />
              </div>
            </div>
            <div className="cw-composer">
              <ChatComposer workspaceMode={workspaceMode} initialMessage={extensionPrompt} initialFiles={libraryReference?[{...libraryReference,ext:libraryReference.name.split('.').pop(),libraryFileId:libraryReference.id}]:[]} onSend={payload=>{setExtensionPrompt("");setLibraryReference(null);handleSend(payload);}} placeholder={isCode ? "描述开发需求、粘贴代码，或选择项目空间开始…" : undefined} />
            </div>
            <div className="cw-capabilities">
              {capabilities.map((it) => (
                <button key={it.id} type="button" className="cw-cap">
                  <Icon name={it.icon} src={it.src} size={16} />
                  <span>{it.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
