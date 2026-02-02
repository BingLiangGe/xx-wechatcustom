// Component/qrcodeCanvas/qrcodeCanvas.js

import UQRCode from 'uqrcodejs';
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    width: {
      type: Number,
      value: 300
    },
    content: {
      type: String,
      value: 'qrcode canvas test'
    }
  },
  lifetimes: {
    ready() {
      this.createCanvas()
    }
  },

  observers: {
    'content'(val) {
      this.updateQR(this.properties.content)
    }
  },
  /**
   * 组件的初始数据
   */
  data: {
    ctx: null
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /// 创建画布
  createCanvas() {
    // console.log('2233445566')
    var self = this;
    const query = wx.createSelectorQuery().in(this)
    query.select('#qrcode')
      .fields({ node: true, size: true })
      .exec(this.initCanvas.bind(this))
  },
  /// 初始化画布
  initCanvas(res) {
    const canvas = res[0].node
    canvas.width = this.properties.width
    canvas.height = this.properties.width
    
    const ctx = canvas.getContext('2d')
    this.data.ctx = ctx
    this.updateQR(this.properties.content)
  },
  /// 更新二维码
  updateQR(content) {
    const qr = new UQRCode()
    qr.data = content;
    qr.size = this.properties.width;
    qr.margin = 5;
    qr.make();
    qr.canvasContext = this.data.ctx;
    qr.drawCanvas();
  },
  }
})