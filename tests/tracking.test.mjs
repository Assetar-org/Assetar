import assert from "node:assert/strict";
import test from "node:test";
import { buildMarketingHead, buildTrackingHead } from "../shared/head.mjs";

const tracking = {
  metaPixelId: "1575253296919880",
  snapchatPixelIds: ["270c3727-c4a1-40eb-ab7c-a20848ca03cd"],
  roazrId: "7094e2c9-2aea-4ef0-bb96-509dafc217fb",
  roazrFunnel: "bcd49490-81d9-41ed-9d07-575e05e862c6",
};
const cmsSnap = "1e3307fd-52b0-425d-ae9c-d94cd11f8b13";

test("old-site tags are added: Meta Pixel and both Roazr steps", () => {
  const head = buildTrackingHead(tracking, { enabled: true, snapchatPixelId: cmsSnap });
  const meta = head.script.find((s) => s.key === "meta-pixel").innerHTML;
  assert.match(meta, /fbq\('init',"1575253296919880"\);fbq\('track','PageView'\)/);
  assert.match(head.noscript[0].innerHTML, /tr\?id=1575253296919880&ev=PageView/);
  assert.match(head.script.find((s) => s.key === "roazr-init").innerHTML, /RoazrID="7094e2c9/);
  for (const step of ["landing", "whatsapp"]) {
    const tag = head.script.find((s) => s.key === `roazr-${step}`);
    assert.equal(tag.src, `https://app.roazr.com/scripts/${step}.js`);
    assert.equal(tag["data-roazr-step"], step);
  }
});

test("both Snapchat pixels are set up once, with one page view", () => {
  const marketing = { enabled: true, snapchatPixelId: cmsSnap };
  const all = [
    ...buildMarketingHead(marketing, tracking.snapchatPixelIds).script,
    ...buildTrackingHead(tracking, marketing).script,
  ];
  const inits = all.filter((s) => s.key === "snapchat-init");
  assert.equal(inits.length, 1);
  assert.match(inits[0].innerHTML, new RegExp(cmsSnap));
  assert.match(inits[0].innerHTML, /270c3727-c4a1-40eb-ab7c-a20848ca03cd/);
  assert.equal(inits[0].innerHTML.match(/PAGE_VIEW/g).length, 1);
});

test("old Snapchat pixel still loads when the CMS has none", () => {
  const head = buildTrackingHead(tracking, { enabled: false });
  assert.match(head.script.find((s) => s.key === "snapchat-init").innerHTML, /270c3727/);
});

test("bad or empty IDs add nothing", () => {
  const head = buildTrackingHead({ metaPixelId: "x');alert(1)//", roazrId: "nope", snapchatPixelIds: ["</script>"] });
  assert.deepEqual(head, { script: [], noscript: [] });
});
