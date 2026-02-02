// pages/subPage/dithering/dithering.js
// pages/your-page/your-page.js

const dpr = wx.getSystemInfoSync().pixelRatio; // 获取设备像素比
Page({
  data: {
    canvasWidth: 300,
    canvasHeight: 180,
  },

  onReady() {
    // 页面初次渲染完成时获取 Canvas 实例
    this.getCanvasContext();
  },

  getCanvasContext() {
    const query = wx.createSelectorQuery();
    query.select('#myCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) {
          console.error('Canvas not found or node not available.');
          return;
        }
        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');

        // 设置 Canvas 尺寸以匹配元素尺寸，避免图片拉伸
        // canvas.width = this.data.canvasWidth;
        // canvas.height = this.data.canvasHeight;
        canvas.width = res[0].width * dpr;   // 物理宽度
        canvas.height = res[0].height * dpr; // 物理高度
        ctx.scale(dpr, dpr); // 根据dpr进行缩放，确保清晰度
        console.log(canvas.width)
        console.log(canvas.height)
        console.log(dpr)
        this.data.canvas = canvas;
        this.data.ctx = ctx;
        console.log('Canvas context obtained:', this.data.ctx);
        console.log('Canvas context obtained. Physical size:', canvas.width, 'x', canvas.height);
        console.log('Canvas context obtained. CSS size:', res[0].width, 'x', res[0].height);
      });
  },

  loadImageAndProcess() {
    if (!this.data.canvas || !this.data.ctx) {
      wx.showToast({
        title: 'Canvas 未准备好，请稍候',
        icon: 'none'
      });
      return;
    }
    wx.chooseMedia({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        console.log(res)
        const tempFilePath = res.tempFiles[0].tempFilePath;
        console.log('Selected image path:', tempFilePath);
        const image = this.data.canvas.createImage();
        image.src = tempFilePath;
        image.onload = () => {
          // 清空 Canvas
          this.data.ctx.clearRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);
          // 计算图片缩放以适应 Canvas
          const imgWidth = image.width;
          const imgHeight = image.height;
          console.log(imgWidth)
          console.log(imgHeight)
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            /// 要旋转图片90度
            this.rotateImageProcess(image)
          } else {
            this.imageProcess(image)
          }
          wx.showToast({
            title: '图片处理完成',
            icon: 'success'
          });
        };
        image.onerror = (err) => {
          console.error('Image load error:', err);
          wx.showToast({
            title: '图片加载失败',
            icon: 'none'
          });
        };
      },
      fail: (err) => {
        console.error('Choose image failed:', err);
        wx.showToast({
          title: '选择图片失败',
          icon: 'none'
        });
      }
    })
  },

  /// 需要旋转90度的处理
  rotateImageProcess(image) {
    let drawWidth = this.data.canvasWidth;
    let drawHeight = this.data.canvasHeight;
          const imgWidth = image.width;
          const imgHeight = image.height;
            console.log("要旋转图片90度")
            /// 宽小于搞 不符合800 * 480的宽高比，需要旋转图片
            const newRatio = imgHeight / imgWidth;
            if (drawWidth / drawHeight > newRatio) {
              drawWidth = drawHeight * newRatio;
            } else {
              drawHeight = drawWidth / newRatio;
            }

            const offsetX = (this.data.canvasWidth - drawWidth) / 2;
            const offsetY = (this.data.canvasHeight - drawHeight) / 2;
            console.log(offsetX)
            console.log(offsetY)
            // 计算旋转中心
            const centerX = this.data.canvasWidth / 2;
            const centerY = this.data.canvasHeight / 2;
            this.data.ctx.save();
            this.data.ctx.translate(centerX, centerY);
            this.data.ctx.rotate(Math.PI / 2); // 顺时针90度
            // 平移回来，使得绘制时的 (0,0) 对应旋转后图片的左上角
            // 注意：旋转90度后，原宽高交换，所以平移回来的起点是负的旋转后的尺寸一半
            this.data.ctx.translate(-centerY, -centerX); // 这里是 -CanvasHeight/2, -CanvasWidth/2
            // 绘制图片到旋转后的 Canvas 上
            // 此时 drawImage 的参数应该是相对于旋转后的坐标系的
            // 如果你想让图片旋转后充满 Canvas，则需要绘制到整个旋转后的区域
            // 关键：drawImage 的 width 和 height 应该用原始的 drawWidth, drawHeight
            // 但因为坐标系已经旋转，所以它们会交换作用。
            this.data.ctx.drawImage(image, offsetY, offsetX, drawHeight, drawWidth);
            // 获取图片像素数据
            const imageData = this.data.ctx.getImageData(offsetX * dpr , offsetY * dpr, drawWidth * dpr, drawHeight * dpr);
            console.log('Processing imageData dimensions:', imageData.width, 'x', imageData.height);
            console.log('Original image data:', imageData.data.length);
            this.data.ctx.restore(); // 恢复Canvas状态，以便后续操作不受旋转影响
            // 执行抖动处理
            this.ditherImage(imageData);

            // 再次保存上下文，绘制抖动后的图片
            this.data.ctx.save();
            this.data.ctx.translate(centerX, centerY);
            this.data.ctx.rotate(Math.PI / 2);
            this.data.ctx.translate(-centerY, -centerX);
            this.data.ctx.putImageData(imageData, offsetX * dpr, offsetY * dpr); // 将处理后的数据放回旋转后的位置
            this.data.ctx.restore();
            console.log(this.data.canvasWidth)
          console.log(this.data.canvasHeight)
          console.log(drawWidth)
          console.log(drawHeight)
  },
  /// 正常图片的处理
  imageProcess(image) {
    let drawWidth = this.data.canvasWidth;
    let drawHeight = this.data.canvasHeight;
            console.log("不需要旋转图片")
            const aspectRatio = image.width / image.height;
            if (drawWidth / drawHeight > aspectRatio) {
              drawWidth = drawHeight * aspectRatio;
            } else {
              drawHeight = drawWidth / aspectRatio;
            }
            const offsetX = (this.data.canvasWidth - drawWidth) / 2;
            const offsetY = (this.data.canvasHeight - drawHeight) / 2;
            console.log(offsetX)
            console.log(offsetY)
            this.data.ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

            // 获取图片像素数据
            const imageData = this.data.ctx.getImageData(offsetX * dpr, offsetY * dpr, drawWidth * dpr, drawHeight * dpr);
            console.log('Processing imageData dimensions:', imageData.width, 'x', imageData.height);
            console.log('Original image data:', imageData.data.length);
            // 执行抖动处理
            this.ditherImage(imageData);
            // 将处理后的像素数据放回 Canvas
            this.data.ctx.putImageData(imageData, offsetX * dpr, offsetY * dpr);

            console.log(this.data.canvasWidth)
          console.log(this.data.canvasHeight)
          console.log(drawWidth)
          console.log(drawHeight)
  },

  // --- 抖动算法实现 ---
  ditherImage(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    console.log(width)
    console.log(height)
    // 定义四色水墨屏的颜色：黑、白、红、黄 (R, G, B)
    const BLACK = [0, 0, 0];
    const WHITE = [255, 255, 255];
    const RED = [255, 0, 0]; // 红
    const YE = [255, 255, 0]; // 黄色
    // 辅助函数：计算两颜色之间的欧氏距离
    const colorDistance = (c1, c2) => {
      return Math.sqrt(
        Math.pow(c1[0] - c2[0], 2) +
        Math.pow(c1[1] - c2[1], 2) +
        Math.pow(c1[2] - c2[2], 2)
      );
    };

    // 辅助函数：找到最接近的抖动颜色
    const findClosestColor = (r, g, b) => {
      const pixelColor = [r, g, b];
      const colors = [BLACK, WHITE, RED, YE];
      let closestColor = colors[0];
      let minDistance = colorDistance(pixelColor, colors[0]);

      for (let i = 1; i < colors.length; i++) {
        const dist = colorDistance(pixelColor, colors[i]);
        if (dist < minDistance) {
          minDistance = dist;
          closestColor = colors[i];
        }
      }
      return closestColor;
    };

    // --- Floyd-Steinberg 抖动算法示例 ---
    // 误差扩散权重
    //     X  7/16
    // 3/16 5/16 1/16
    const errorMatrix = [
      { x: 1, y: 0, weight: 7 / 16 },
      { x: -1, y: 1, weight: 3 / 16 },
      { x: 0, y: 1, weight: 5 / 16 },
      { x: 1, y: 1, weight: 1 / 16 }
    ];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4; // 当前像素的RGBA起始索引

        const oldR = data[i];
        const oldG = data[i + 1];
        const oldB = data[i + 2];

        // 找到最接近的目标颜色
        const newColor = findClosestColor(oldR, oldG, oldB);

        // 更新当前像素的颜色
        data[i] = newColor[0];
        data[i + 1] = newColor[1];
        data[i + 2] = newColor[2];

        // 计算误差
        const errR = oldR - newColor[0];
        const errG = oldG - newColor[1];
        const errB = oldB - newColor[2];

        // 扩散误差到相邻像素
        for (const { x: dx, y: dy, weight } of errorMatrix) {
          const nx = x + dx;
          const ny = y + dy;

          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const ni = (ny * width + nx) * 4;
            data[ni] = Math.min(255, Math.max(0, data[ni] + errR * weight));
            data[ni + 1] = Math.min(255, Math.max(0, data[ni + 1] + errG * weight));
            data[ni + 2] = Math.min(255, Math.max(0, data[ni + 2] + errB * weight));
          }
        }
      }
    }
  },

  // 可选：将处理后的图片保存到相册
  saveImage() {
    if (!this.data.canvas || !this.data.ctx) {
      wx.showToast({
        title: 'Canvas 未准备好',
        icon: 'none'
      });
      return;
    }

    wx.canvasToTempFilePath({
      canvas: this.data.canvas,
      x: 0,
      y: 0,
      width: this.data.canvasWidth,
      height: this.data.canvasHeight,
      destWidth: 800,
      destHeight: 480,
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.showToast({
              title: '图片已保存到相册',
              icon: 'success'
            });
          },
          fail: (err) => {
            console.error('保存图片失败', err);
            wx.showToast({
              title: '保存失败',
              icon: 'none'
            });
          }
        });
      },
      fail: (err) => {
        console.error('Canvas to temp file path failed:', err);
        wx.showToast({
          title: '生成图片失败',
          icon: 'none'
        });
      }
    });
  }
});