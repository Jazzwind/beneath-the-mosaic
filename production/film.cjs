'use strict';
// Standalone CLI. All generated files stay in work/.
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { pipeline } = require('node:stream/promises');
const { scene, movie, timeline, W, H, FPS, sans } = require('./render.cjs');
const work = path.join(__dirname, 'work');
const id = n => String(n).padStart(2, '0');
const end = timeline.at(-1).end;
const video = c => 'scene-' + id(c.chapter) + '.mp4';

function checkTimeline() {
  if (timeline.length !== 23 || end !== 447) throw Error('仅支持 23 章双篇成片的时间轴');
  let last = 0;
  for (const [i, c] of timeline.entries()) {
    if (c.chapter !== i + 1 || c.start !== last || c.end <= c.start || !Number.isInteger(c.end * FPS)) {
      throw Error('时间轴不连续，请检查章节 ' + (i + 1));
    }
    last = c.end;
  }
}
function number(s, max) {
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || n >= max) throw Error('秒数应从 0 开始，且小于 ' + max);
  return n;
}
function chapter(s) {
  const n = Number(s);
  if (!Number.isInteger(n) || n < 1 || n > timeline.length) throw Error('章节编号应为 1 到 23 的整数');
  return timeline[n - 1];
}
function run(...args) {
  execFileSync('ffmpeg', ['-v','error','-y','-nostdin',...args],
    { cwd: work, windowsHide: true, stdio: ['ignore','ignore','inherit'] });
}
function checkVideo(file, duration) {
  const data = JSON.parse(execFileSync('ffprobe', ['-v','error','-select_streams','v:0',
    '-show_entries','stream=width,height,nb_frames,duration,avg_frame_rate','-of','json',file],
    { cwd: work, windowsHide: true, encoding: 'utf8' }));
  const v = data.streams[0];
  if (!v || v.width !== W || v.height !== H || v.avg_frame_rate !== FPS + '/1' ||
      Number(v.nb_frames) !== duration * FPS || !(Math.abs(Number(v.duration) - duration) < .001)) {
    throw Error('画面参数或帧数不匹配，请重绘 ' + file);
  }
}
async function stills(times) {
  let current, draw;
  for (const t of times) {
    const k = Math.floor(t * FPS);
    const c = timeline.find(c => k < c.end * FPS);
    if (current !== c) draw = await scene(c.chapter);
    current = c;
    const image = draw(k / FPS - c.start);
    const file = 'still-' + id(c.chapter) + '-' + String(k).padStart(5,'0') + '.jpg';
    fs.writeFileSync(path.join(work,file), image.toBuffer('image/jpeg',94));
    console.log('work/' + file, c.title, k / FPS);
  }
}
async function render(c) {
  const d = c.end - c.start;
  const draw = await scene(c.chapter);
  const enc = spawn('ffmpeg', [
    '-v','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,
    '-r',String(FPS),'-i','pipe:0','-an','-c:v','libx264','-threads','4',
    '-pix_fmt','yuv420p','-preset','veryfast','-crf','14',
    '-x264-params','aq-mode=3:aq-strength=0.9:deblock=-1,-1:psy-rd=0.95,0.16',
    '-g','48','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-vf','scale=out_color_matrix=bt709', video(c)
  ], { cwd: work, windowsHide: true, stdio: ['pipe','ignore','inherit'] });
  const done = new Promise((resolve,reject) => {
    enc.once('error', reject);
    enc.once('close', code => code === 0 ? resolve() : reject(Error('ffmpeg 退出码 ' + code)));
  });
  async function* frames() {
    for (let i = 0; i < d * FPS; ++i) yield Buffer.from(draw(i / FPS).data());
  }
  await Promise.all([pipeline(frames(),enc.stdin),done]);
  checkVideo(video(c), d);
  console.log('work/' + video(c), c.title, d * FPS, 'frames');
}
async function withSound(c) {
  await render(c);
  const file = 'chapter-' + id(c.chapter) + '.mp4';
  run('-i',video(c),'-ss',String(c.start),'-t',String(c.end-c.start),'-i',movie,
      '-map','0:v:0','-map','1:a:0','-map_chapters','-1','-map_metadata','-1',
      '-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',file);
  checkVideo(file,c.end-c.start);
  console.log('work/' + file);
}
function assemble() {
  for (const c of timeline) checkVideo(video(c),c.end-c.start);
  const list = timeline.map(c => "file '" + video(c) + "'").join('\n') + '\n';
  fs.writeFileSync(path.join(work,'scenes.txt'), list);
  run('-f','concat','-i','scenes.txt','-i',movie,
      '-map','0:v:0','-map','1:a:0','-map_chapters','1','-map_metadata','1',
      '-c','copy','-movflags','+faststart','film.mp4');
  checkVideo('film.mp4',end);
  console.log('work/film.mp4');
}
async function main([task, ...args]) {
  checkTimeline();
  fs.mkdirSync(work, {recursive:true});
  console.log('中文字体',sans);
  switch(task) {
    case 'list':
      for (const c of timeline) console.log(id(c.chapter), c.start, c.end, c.title);
      return;
    case 'still':
      if (!args.length) throw Error('请输入至少一个成片秒数');
      return stills(args.map(t=>number(t,end)));
    case 'frame': {
      const c = chapter(args[0]);
      return stills([c.start + number(args[1],c.end-c.start)]);
    }
    case 'sample':
      return stills(timeline.map(c => (c.start+c.end)/2));
    case 'chapter':
      if (!args.length) throw Error('请输入章节编号');
      for (const c of args.map(chapter)) await withSound(c);
      return;
    case 'film':
      for (const c of timeline) await render(c);
      return assemble();
    case 'assemble':
      return assemble();
    default:
      throw Error('用法见 production/README.md。可用命令 list、still、frame、sample、chapter、film、assemble');
  }
}
main(process.argv.slice(2)).catch(e => {console.error(e.message);process.exitCode=1});
