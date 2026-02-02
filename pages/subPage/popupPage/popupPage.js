// pages/subPage/popupPage/popupPage.js

const app = getApp()
var windWidth = wx.getSystemInfoSync().windowWidth;


// 六色配置
const PALETTE = [
  {r:255,g:0,b:0},    // 红
  {r:255,g:255,b:0},  // 黄
  {r:0,g:0,b:255},    // 蓝
  {r:255,g:255,b:255},// 白
  {r:0,g:0,b:0},      // 黑
  {r:0,g:255,b:255}   // 青
];

// 优化版Floyd-Steinberg抖动
function ditherImage(canvasId, callback) {
  wx.canvasGetImageData({
    canvasId: canvasId,
    success: res => {
      const data = new Uint8ClampedArray(res.data)
      console.log(data)
      console.log("处理了")
      const width = res.width
      const height = res.height
      
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4
          const [nr, ng, nb] = findNearestColor(data[idx], data[idx+1], data[idx+2])
          
          // 记录误差
          const er = data[idx] - nr
          const eg = data[idx+1] - ng
          const eb = data[idx+2] - nb
          
          // 更新当前像素
          data[idx] = nr
          data[idx+1] = ng
          data[idx+2] = nb
          
          // 误差扩散（简化版）
          diffuseError(x, y, width, height, er, eg, eb, data)
        }
      }
      
      // 回写处理结果
      wx.canvasPutImageData({
        canvasId: canvasId,
        data: data,
        x: 0,
        y: 0,
        width: width,
        height: height,
        complete: callback
      })
    },
    fail: err => {
      console.log(err)
    }
  })
}

// 颜色匹配优化
function findNearestColor(r, g, b) {
  let minDist = Infinity
  let result = [0,0,0]
  
  PALETTE.forEach(color => {
    const dr = r - color.r
    const dg = g - color.g
    const db = b - color.b
    const dist = dr*dr + dg*dg + db*db
    
    if (dist < minDist) {
      minDist = dist
      result = [color.r, color.g, color.b]
    }
  })
  return result
}
// 调整误差扩散比例
const DIFFUSE_RATIO = 0.85  // 0~1之间调节抖动强度
// 误差扩散（移动端优化版）
function diffuseError(x, y, w, h, er, eg, eb, data) {
  const offsets = [
    [1, 0, 7/16],
    [-1, 1, 3/16],
    [0, 1, 5/16],
    [1, 1, 1/16]
  ]
  
  offsets.forEach(([dx, dy, ratio]) => {
    const nx = x + dx
    const ny = y + dy
    if (nx >=0 && nx < w && ny >=0 && ny < h) {
      const idx = (ny * w + nx) * 4
      data[idx]   = Math.min(255, data[idx]   + er * ratio * DIFFUSE_RATIO)
      data[idx+1] = Math.min(255, data[idx+1] + eg * ratio)
      data[idx+2] = Math.min(255, data[idx+2] + eb * ratio)
    }
  })
}







Page({

  /**
   * 页面的初始数据
   */
  data: {
    showToast: false,
    showPopup: false,
    showModal: false,
    showModal2: false,
    qrcontent: 'qrcode canvas test',
    tempFilePath: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    this.setData({
      screenWidth:  windWidth,
      safeHeight: height
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },
 
  onUpdateQrcode() {
    var string = this.randomString(10)
    console.log(string)
    this.setData({ qrcontent: string })
  },

  onShowToast() {
    // this.setData({ qrcontent: "223344556677" })
    this.setData({ showToast: true });
  },

  onShowPopup() {
    this.setData({ showPopup: true });
  },

  onShowModal() {
    this.setData({ showModal: true });
  },
  onShowModal2() {
    this.setData({ showModal2: true });
  },

  hiddenToast() {
    this.setData({ showToast: false });
  },
  hiddenPopup() {
    this.setData({ showPopup: false });
  },

  onConfirm() {
    console.log('确认操作');
    this.setData({ showModal: false });
    this.setData({ showModal2: false });
  },

  onCancel() {
    console.log('取消操作');
    this.setData({ showModal: false });
    this.setData({ showModal2: false });
  },
  /// 生成随机字符串
  randomString(length = 8) {
    return Math.random().toString(36).slice(2, 2 + length).padEnd(length, '0');
  },
  // 选择图片
  chooseImage() {
    wx.chooseImage({
      success: res => {
        this.setData({ tempFilePath: res.tempFilePaths[0] })
        this.drawOriginalImage()
      }
    })
  },

  // 绘制原图到canvas
  drawOriginalImage() {
    const ctx = wx.createCanvasContext('ditherCanvas')
    ctx.drawImage(this.data.tempFilePath, 0, 0, 300, 300)
    ctx.draw(() => {
      console.log('图片绘制完成')
    })
  },

  // 处理图片
  processImage() {
    wx.showLoading({title: '处理中...'})
    
    // 延时确保draw完成
    setTimeout(() => {
      ditherImage('ditherCanvas', () => {
        wx.hideLoading()
        this.saveToAlbum()
      })
    }, 500)
  },

  // 保存到相册
  saveToAlbum() {
    wx.canvasToTempFilePath({
      canvasId: 'ditherCanvas',
      success: res => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => wx.showToast({title: '保存成功'})
        })
      }
    })
  }
})