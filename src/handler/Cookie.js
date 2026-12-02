const logger = require('@utils/logger');
const parser = require('./parser/');
const gv = require('./globalVarible');
const getBasearr = require('./basearr');

const {
  numToNumarr4,
  crc32,
  ascii2string,
  numarrAddTime,
  aesCbcEncrypt,
  numarrJoin,
  encodeRsBase64,
  huffmanCompress,
  xor,
} = parser;

module.exports = class {
  constructor(coder) {
    this.coder = coder;
    parser.init(coder)
    this.config = { ...gv.makecookieRuntimeConfig };
    if (!this.config.codeUid) this.config.codeUid = this.getCodeUid();
    if (!this.config.r2mkaTime) this.config.r2mkaTime = +ascii2string(gv.keys[21]);
    // console.log(this.config);
  }

  run() {
    const basearr = getBasearr(this.config, gv);
    logger.info(`basearr【${basearr.length}】: [${basearr}]`)
    const basearrEncrypt = aesCbcEncrypt(
      xor(
        huffmanCompress(basearr),
        gv.keys[2],
        16
      ),
      numarrAddTime(gv.keys[17], this.config.runTime, this.config.random)[0],
      0
    )
    const nextarr = numarrJoin(
      numarrJoin(
        2,
        numToNumarr4([this.config.r2mkaTime, this.config.startTime]),
        gv.keys[2]
      ),
      gv.config.adapt?.hasDebug ? basearrEncrypt.length >> 8 & 255 | 128 : undefined,
      basearrEncrypt,
    )
    return '0' + encodeRsBase64(
      aesCbcEncrypt(
        [
          ...numToNumarr4(crc32(nextarr)),
          ...nextarr
        ],
        numarrAddTime(gv.keys[16], this.config.runTime, this.config.random)[0],
        1,
        this.config.random
      )
    );
  }

  getCodeUid() {
    const mainFunctionCode = this.coder.code.slice(...this.coder.mainFunctionIdx);
    const one = crc32(this.coder.functionsNameSort[ascii2string(gv.keys[33])].code);
    const len = parseInt(mainFunctionCode.length / 100);
    const start = len * ascii2string(gv.keys[34]);
    const two = crc32(mainFunctionCode.substr(start, len))
    return (one ^ two) & 65535;
  }
}
