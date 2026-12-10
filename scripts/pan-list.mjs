// 只列一层目录，不写任何文件
const token = process.env.BAIDU_ACCESS_TOKEN;
const dir = process.argv[2];

let start = 0;
const all = [];

while (true) {
  const res = await fetch(
    `https://pan.baidu.com/rest/2.0/xpan/file?method=list&access_token=${token}` +
    `&dir=${encodeURIComponent(dir)}&start=${start}&limit=1000`,
  );
  const body = await res.json();

  if (body.errno !== 0) {
    console.error(`errno ${body.errno}：${body.errmsg ?? "没有附带说明"}`);
    process.exit(1);
  }

  all.push(...(body.list ?? []));
  if ((body.list ?? []).length < 1000) break;
  start += 1000;
}

for (const item of all) {
  if (item.isdir) continue;
  console.log(`${item.server_filename}\t${item.size}\t${item.fs_id}`);
}