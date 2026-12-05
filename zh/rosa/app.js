const actionNames = {
  greet: "问候",
  elicit: "询问需求",
  inform: "提供信息",
  recommend: "推荐",
  hold: "暂不介入"
};
const stageNames = { attention: "注意", interest: "兴趣", desire: "欲望", action: "行动" };
const annotations = window.ROSA_CASES_ZH;
const localData = location.protocol === "file:"
  ? JSON.parse(document.querySelector("#localCaseMetadata").textContent)
  : null;

const select = document.querySelector("#caseSelect");
const video = document.querySelector("#demoVideo");
const source = document.querySelector("#videoSource");
const frameStrip = document.querySelector("#frameStrip");
const status = document.querySelector("#demoStatus");
let cases = [];
let currentIndex = 0;

async function fetchText(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`读取 ${path} 失败（状态码 ${response.status}）`);
  }
  return response.text();
}

async function loadCases() {
  const dataFiles = localData ? [] : await Promise.all([
    fetchText("../../rosa/data/train.jsonl"),
    fetchText("../../rosa/data/test.jsonl")
  ]);
  cases = (localData?.synthetic || dataFiles.flatMap((text) =>
    text.trim().split("\n").filter(Boolean).map((line) => JSON.parse(line))
  )).sort((a, b) => a.id.localeCompare(b.id));

  if (!cases.length) {
    throw new Error("没有可用的合成零售案例。");
  }

  cases.forEach((item, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${item.id.replace("demo_", "案例 ")} · ${actionNames[item.Action.type] || item.Action.type}`;
    select.appendChild(option);
  });
  select.disabled = false;
  document.querySelector("#prevCase").disabled = false;
  document.querySelector("#nextCase").disabled = false;
  document.querySelector("#caseCount").textContent = `${cases.length} 个合成案例`;
  renderCase(Math.max(0, cases.findIndex((item) => item.id === "demo_008")));
}

function renderCase(index) {
  currentIndex = (index + cases.length) % cases.length;
  const item = cases[currentIndex];
  const title = annotations.synthetic[item.id]?.title || item.id;
  const videoPath = `../../rosa/assets/retailvid/${item.id}.mp4`;
  select.value = String(currentIndex);
  source.src = videoPath;
  video.poster = `../../rosa/assets/retailvid/${item.images[0].split("/").pop()}`;
  video.setAttribute("aria-label", `无声合成零售视频：${title}`);
  document.querySelector("#videoFallback").href = videoPath;
  video.load();

  document.querySelector("#caseTitle").textContent = title;
  document.querySelector("#videoTitle").textContent = title;
  document.querySelector("#casePosition").textContent =
    `${String(currentIndex + 1).padStart(2, "0")} / ${cases.length}`;
  const annotation = annotations.synthetic[item.id];
  document.querySelector("#observedBehavior").textContent =
    annotation?.observed || item.St?.observable_behavior || "暂无标注";
  document.querySelector("#actionLabel").textContent =
    `给定的服务动作 · ${actionNames[item.Action.type] || item.Action.type}`;
  document.querySelector("#actionContent").textContent =
    annotation?.action || item.Action.content || "暂无标注";
  const stage = item["St+1"].aida_stage;
  document.querySelector("#outcomeLabel").textContent =
    `参考结果 · ${stageNames[stage] || stage}`;
  document.querySelector("#outcomeBehavior").textContent =
    annotation?.outcome || item["St+1"].observable_behavior || "暂无标注";

  frameStrip.replaceChildren();
  item.images.forEach((image, frameIndex) => {
    const thumb = document.createElement("img");
    thumb.src = `../../rosa/assets/retailvid/${image.split("/").pop()}`;
    thumb.alt = `${title}，第 ${frameIndex + 1} 张输入帧`;
    thumb.loading = "lazy";
    frameStrip.appendChild(thumb);
  });
}

select.addEventListener("change", (event) => renderCase(Number(event.target.value)));
document.querySelector("#prevCase").addEventListener("click", () => renderCase(currentIndex - 1));
document.querySelector("#nextCase").addEventListener("click", () => renderCase(currentIndex + 1));

const realSelect = document.querySelector("#realSelect");
const realVideo = document.querySelector("#realVideo");
const realSource = document.querySelector("#realVideoSource");
let realCases = [];
let realCurrentIndex = 0;

function renderRealCase(index) {
  realCurrentIndex = (index + realCases.length) % realCases.length;
  const item = realCases[realCurrentIndex];
  const title = annotations.real[item.id]?.title || item.id;
  const videoPath = `../../rosa/assets/prism/${item.id}.mp4`;
  realSelect.value = String(realCurrentIndex);
  realSource.src = videoPath;
  realVideo.setAttribute("aria-label", `PRISM 第一人称零售实拍：${title}`);
  document.querySelector("#realVideoFallback").href = videoPath;
  realVideo.load();

  document.querySelector("#realVideoTitle").textContent = title;
  document.querySelector("#realCaseTitle").textContent = title;
  document.querySelector("#realPosition").textContent =
    `${String(realCurrentIndex + 1).padStart(2, "0")} / ${realCases.length}`;
  document.querySelector("#realScene").textContent = annotations.real[item.id]?.scene || item.scene || "暂无标注";
  document.querySelector("#realBehavior").textContent = annotations.real[item.id]?.current_behavior || item.current_behavior || "暂无标注";
  document.querySelector("#realActionLabel").textContent =
    `基准参考动作 · ${actionNames[item.benchmark_reference_action] || item.benchmark_reference_action}`;
  document.querySelector("#realAction").textContent =
    actionNames[item.benchmark_reference_action] || item.benchmark_reference_action;
  document.querySelector("#realDuration").textContent =
    `${item.duration.toFixed(item.duration % 1 ? 1 : 0)} 秒`;
}

async function loadRealCases() {
  realCases = localData?.real || JSON.parse(await fetchText("../../rosa/data/prism_samples.json"));
  if (!realCases.length) {
    throw new Error("没有可用的 PRISM 实拍案例。");
  }

  realCases.forEach((item, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${String(index + 1).padStart(2, "0")} · ${annotations.real[item.id]?.title || item.id}`;
    realSelect.appendChild(option);
  });
  realSelect.disabled = false;
  document.querySelector("#prevReal").disabled = false;
  document.querySelector("#nextReal").disabled = false;
  document.querySelector("#realCount").textContent = `${realCases.length} 个实拍案例`;
  renderRealCase(0);
}

realSelect.addEventListener("change", (event) => renderRealCase(Number(event.target.value)));
document.querySelector("#prevReal").addEventListener("click", () => renderRealCase(realCurrentIndex - 1));
document.querySelector("#nextReal").addEventListener("click", () => renderRealCase(realCurrentIndex + 1));

loadCases().catch((error) => {
  status.hidden = false;
  status.textContent = `案例数据加载失败： ${error.message}`;
  console.error(error);
});

loadRealCases().catch((error) => {
  status.hidden = false;
  status.textContent = status.textContent
    ? `${status.textContent} 实拍案例加载失败： ${error.message}`
    : `实拍案例加载失败： ${error.message}`;
  console.error(error);
});
