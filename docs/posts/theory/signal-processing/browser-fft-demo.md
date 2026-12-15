---
title: Python 信号处理示例：FFT 与窗函数
---

<script setup>
const fftCode = `import numpy as np

fs = 1000
n = 1000
t = np.arange(n) / fs
x = np.sin(2 * np.pi * 50 * t)
f = np.fft.rfftfreq(n, d=1 / fs)
a = np.abs(np.fft.rfft(x)) / n
a[1:-1] *= 2
peak = np.argmax(a)
print(f"主峰：{f[peak]:.1f} Hz")
print(f"单边幅值：{a[peak]:.3f}")`
const windowCode = `import numpy as np

fs = 1000
n = 1000
t = np.arange(n) / fs
x = np.sin(2 * np.pi * 50.4 * t)
f = np.fft.rfftfreq(n, d=1 / fs)
for name, w in [("矩形窗", np.ones(n)), ("Hann 窗", np.hanning(n))]:
    power = np.abs(np.fft.rfft(x * w)) ** 2
    far = power[np.abs(f - 50.4) > 5].sum() / power.sum()
    print(f"{name}：主峰 ±5 Hz 以外能量占比 {far:.4%}")`
</script>

# Python 信号处理示例：FFT 与窗函数

复制下方 Python 脚本，在已安装 NumPy 的本地环境中运行。示例使用合成数据，采样率为 1,000 Hz，采样点数为 1,000，频率间隔为 1 Hz。

## 用 FFT 读取 50 Hz 主峰 {#fft-peak}

对幅值为 1 的 50 Hz 正弦波执行实数 FFT。正频率幅值乘以 2，直流与奈奎斯特频点除外。预期结果为主峰 50.0 Hz，单边幅值 1.000。

<PyodideRunner :code="fftCode" />

## 对比矩形窗与 Hann 窗 {#window-leakage}

将信号改为 50.4 Hz，使频率落在两个频点之间。比较各自功率谱中距输入频率超过 5 Hz 的能量占比。Hann 窗预期降低远离主峰的泄漏，同时展宽主瓣。

<PyodideRunner :code="windowCode" />

[返回工程工具中心](https://www.nvhtest.cn/engineering/)
