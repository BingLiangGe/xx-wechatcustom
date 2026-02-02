// pages/subPage/dither/dither.js

// 初始化配置
const CONFIG = {
  DITHER_BLOCK: 256,
  RED_WEIGHT: 1.25,
  ERROR_DIFFUSION: [
    { x:1, y:0, ratio:7/16 },
    { x:-1, y:1, ratio:3/16 },
    { x:0, y:1, ratio:5/16 },
    { x:1, y:1, ratio:1/16 }
  ]
}

Page({
  data: {
    canvasReady: false,
    processing: false,
    progress: 0
  },

  onReady() {
    this.initCanvas()
  },

  // Canvas初始化
  initCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#mainCanvas')
      .fields({ node: true, size: true })
      .exec(res => {
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getSystemInfoSync().pixelRatio
        
        // 高清屏适配
        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)

        this.setData({ 
          canvasReady: true,
          canvasCtx: ctx,
          canvasNode: canvas
        })
      })
  },

  // 主处理流程
  async processImage() {
    try {
      this.setData({ processing: true })
      
      // 选择图片
      const { tempFilePath } = await this.chooseImage()
      
      // 加载图片
      const imgInfo = await this.loadImage(tempFilePath)
      
      // 分块处理
      const blocks = await this.processBlocks(imgInfo)
      
      // 合成结果
      await this.compositeResult(blocks)
      
      wx.showToast({ title: '处理完成' })
    } catch (e) {
      this.handleError(e)
    } finally {
      this.setData({ processing: false })
    }
  },

  // 分块处理逻辑
  async processBlocks({ width, height }) {
    const blocks = []
    const totalBlocks = Math.ceil(width/CONFIG.DITHER_BLOCK) * Math.ceil(height/CONFIG.DITHER_BLOCK)
    
    for (let y = 0; y < height; y += CONFIG.DITHER_BLOCK) {
      for (let x = 0; x < width; x += CONFIG.DITHER_BLOCK) {
        const blockWidth = Math.min(CONFIG.DITHER_BLOCK, width - x)
        const blockHeight = Math.min(CONFIG.DITHER_BLOCK, height - y)
        
        // 获取像素数据
        const { data } = await this.getImageData(x, y, blockWidth, blockHeight)
        
        // 处理分块
        const processed = this.ditherBlock(data, blockWidth)
        
        // 更新进度
        this.setData({
          progress: blocks.length / totalBlocks
        })
        
        blocks.push({ x, y, data: processed })
      }
    }
    return blocks
  },

  async chooseImage() {
    const res = await wx.chooseMedia({count:1})
    // this.setData({ tempFilePath: res.tempFiles[0].tempFilePath })
    return  res.tempFiles[0].tempFilePath
  },
  // 核心抖动算法
  ditherBlock(data, width) {
    const height = data.length / (width * 4)
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4
        
        // 红色增强
        let r = Math.min(data[idx] * CONFIG.RED_WEIGHT, 255)
        let g = data[idx + 1]
        let b = data[idx + 2]

        // 查找最近颜色
        const [nr, ng, nb] = this.findNearestColor(r, g, b)

        // 记录误差
        const errR = r - nr
        const errG = g - ng
        const errB = b - nb

        // 扩散误差
        CONFIG.ERROR_DIFFUSION.forEach(({ x:dx, y:dy, ratio }) => {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && nx < width && ny < height) {
            const nIdx = (ny * width + nx) * 4
            data[nIdx] += errR * ratio
            data[nIdx + 1] += errG * ratio
            data[nIdx + 2] += errB * ratio
          }
        })

        // 更新像素
        data[idx] = nr
        data[idx + 1] = ng
        data[idx + 2] = nb
      }
    }
    return data
  },
  // 图片加载方法
async loadImage(tempFilePath) {
  try {
    wx.showLoading({ title: '加载中...', mask: true })
    
    // 加载图片到临时画布
    const { canvas: tempCanvas, ctx: tempCtx } = await this.createTempCanvas()
    
    // 获取图片信息
    const { width: imgWidth, height: imgHeight } = await new Promise((resolve, reject) => {
      wx.getImageInfo({
        src: tempFilePath,
        success: resolve,
        fail: reject
      })
    })

    // 计算适配尺寸
    const [canvasWidth, canvasHeight] = this.calcAspectRatio(imgWidth, imgHeight, 
      this.data.canvasNode.width / this.data.canvasNode._dpr,
      this.data.canvasNode.height / this.data.canvasNode._dpr
    )

    // 绘制图片到临时画布
    await new Promise((resolve, reject) => {
      const img = tempCanvas.createImage()
      img.onload = () => {
        tempCtx.drawImage(img, 0, 0, canvasWidth, canvasHeight)
        resolve()
      }
      img.onerror = reject
      img.src = tempFilePath
    })

    return {
      width: canvasWidth,
      height: canvasHeight,
      data: await this.getImageData(tempCanvas)
    }
  } catch (e) {
    console.error('图片加载失败:', e)
    throw new Error('图片加载失败，请检查文件格式（支持PNG/JPG）')
  } finally {
    wx.hideLoading()
  }
},

// 创建临时离屏画布
createTempCanvas() {
  return new Promise(resolve => {
    const query = wx.createSelectorQuery()
    query.select('#tempCanvas')
      .node()
      .exec(res => {
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        resolve({ canvas, ctx })
      })
  })
},

// 获取像素数据
getImageData(canvas) {
  return new Promise(resolve => {
    wx.nextTick(() => {
      resolve(
        canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
      )
    })
  })
},

// 计算等比适配尺寸
calcAspectRatio(srcW, srcH, maxW, maxH) {
  const ratio = Math.min(maxW/srcW, maxH/srcH)
  return [
    Math.floor(srcW * ratio),
    Math.floor(srcH * ratio)
  ]
}
})