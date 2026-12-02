function buildHuffmanTree() {
  let arr = [];
  for (let i = 1; i < 255; i++) {
    arr.push({
      total: 1,
      idx: i
    });
  }
  arr.push({
    total: 6,
    idx: 255
  }, {
    total: 45,
    idx: 0
  }
  );
  function parse(item) {
    for (let i = 0; i < arr.length; i++) {
      if (item.total <= arr[i].total) {
        arr.splice(i, 0, item);
        return;
      }
    }
    arr.push(item);
  }
  while (arr.length > 1) {
    const [one, two] = arr.slice(0, 2);
    arr = arr.slice(2);
    parse({
      total: one.total + two.total,
      first: one,
      second: two
    });
  }
  return arr[0];
}

function getPaddingPrefix(arr) {
  for (let idx in arr) {
    if (arr[idx].val >= 8) {
      return arr[idx].key >> arr[idx].val - 8;
    }
  }
}

function buildHuffmanCodebook(tree, config = {key: 0, val: 0}, arr = []) {
  // 构建固定权重的霍夫曼码表和尾部填充前缀。
  if (tree.idx === undefined) {
    buildHuffmanCodebook(tree.first, {
      key: config.key << 1,
      val: config.val + 1
    }, arr);
    buildHuffmanCodebook(tree.second, {
      key: (config.key << 1) + 1,
      val: config.val + 1
    }, arr)
  } else {
    arr[tree.idx] = config;
  }
  return [arr, getPaddingPrefix(arr)];
}

let huffmanCodebook = undefined;

module.exports = function huffmanCompress(numarr) {
  // 使用固定权重的霍夫曼码表压缩字节数组；不执行加密。
  if (!huffmanCodebook) huffmanCodebook = buildHuffmanCodebook(buildHuffmanTree());
  const ans = [];
  const len = numarr.length;
  let one = 0, two = 0;
  for (let i = 0; i < len; i++) {
    const cfg = huffmanCodebook[0][numarr[i]];
    one = one << cfg.val | cfg.key;
    two += cfg.val;
    while (two >= 8) {
      ans.push(one >> two - 8);
      one &= ~(255 << two - 8);
      two -= 8;
    }
  }
  if (two > 0) {
    ans.push(one << 8 - two | huffmanCodebook[1] >> two);
  }
  return ans;
}
