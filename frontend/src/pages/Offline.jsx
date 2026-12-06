import React, { useEffect, useState } from "react";
import { api } from "../api";
import { formatResult } from "../format";

export default function Offline() {
  const [sid, setSid] = useState(1);
  const [abn, setAbn] = useState("是");
  const [did, setDid] = useState(1);
  const [counts, setCounts] = useState(null);
  const [msg, setMsg] = useState("");
  const [rmsg, setRmsg] = useState("");
  const loadCounts = async () => setCounts(await api.deliveryCount(did));
  useEffect(() => { loadCounts().catch(console.error); }, [did]);
  const go = async () => {
    setMsg(formatResult(await api.offline({ 会话ID: sid, 异常: abn === "是" })));
    await loadCounts();
  };
  const again = async () => {
    const res = await api.offlineAgain({ 会话ID: sid, 异常: true });
    setRmsg(formatResult(res) + "\n" + countLine(res));
    await loadCounts();
  };
  const countLine = (res) => {
    if (res && res.后待投条数 != null) {
      return `待投：${res.前待投条数} → ${res.后待投条数} · 听法 ${res.复离听法}`;
    }
    return "";
  };
  return (
    <div>
      <h1>离线槌</h1>
      <p className="lead">
        标记会话离线。异常断开且规钉允许自动投递时，会把附着遗言推进投递廊。
        对已离线会话再打异常，由规钉页的「复离增减听法」决定是新增一笔还是合并进原待投。
      </p>
      <div className="row">
        <label>会话ID<input type="number" value={sid} onChange={(e) => setSid(+e.target.value || 1)} /></label>
        <label>异常断开
          <select value={abn} onChange={(e) => setAbn(e.target.value)}>
            <option value="是">是</option>
            <option value="否">否（主动卸线）</option>
          </select>
        </label>
        <button onClick={go}>打离线</button>
      </div>
      {msg && <div className="msg">{msg}</div>}

      <div className="panel" style={{ marginTop: 14 }}>
        <div className="row" style={{ marginBottom: 0 }}>
          <label>端ID<input type="number" value={did} onChange={(e) => setDid(+e.target.value || 1)} /></label>
          <button className="secondary" onClick={again}>再打异常离线</button>
          <button className="secondary" onClick={loadCounts}>核对投递廊计数</button>
        </div>
        <p className="lead" style={{ marginBottom: 0 }}>
          只用于已离线会话。同一窗口不要既再入又合并——听法在规钉页切换。
        </p>
      </div>
      {counts && (
        <div className="kpi">
          <div className="cell"><div className="n">{counts.待投条数}</div><div className="l">投递廊待投</div></div>
          <div className="cell"><div className="n">{counts.在途条数}</div><div className="l">在途</div></div>
          <div className="cell"><div className="n">{counts.投递总条数}</div><div className="l">投递总数</div></div>
          <div className="cell"><div className="n" style={{ fontSize: 14 }}>{counts.待投行标识?.join(",") || "-"}</div><div className="l">待投行标识</div></div>
        </div>
      )}
      {rmsg && <div className="msg">{rmsg}</div>}
    </div>
  );
}
