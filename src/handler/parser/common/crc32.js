// 计算字符串（UTF-8）或字节数组的 CRC32 校验值，返回无符号 32 位整数。
const gv = require('@src/handler/globalVarible');

function str2code(str) {
  str = unescape(encodeURIComponent(str));
  return str.split('').map(it => it.charCodeAt())
}

module.exports = function crc32(numarr) {
  if (typeof numarr === 'string') numarr = str2code(numarr);
  let val = 0 ^ -1;
  for (let i = 0; i < numarr.length; ) {
    val = val >>> 8 ^ gv.bignum[(val ^ numarr[i++]) & 255];
  }
  return (val ^ -1) >>> 0;
}
