---
title: Python 自动化测试：App 自动化（低）
date: 2026-04-28
lang: zh-cn
parent: Interview/Testing/
---

> 原文来源：[小林coding — Python 自动化测试面试题（三、App自动化(低)）](https://www.xiaolincoding.com/interview/python_automation.html)

## 1. 你在项目中使用的App自动化测试框架是什么？为什么选择它？

**回答话术：**

我使用的是 **Appium + Pytest + POM模式** 的框架。

选择Appium是因为它跨平台，一套代码可以同时测试Android和iOS，基于WebDriver协议，API和Selenium类似，学习成本低。

Pytest提供了强大的测试管理能力，fixture机制可以很好地管理设备连接、应用启动等前置条件。

POM模式让页面元素和业务逻辑分离，页面改版时只需修改Page类，测试用例不受影响。

对于简单场景，我也会用uiautomator2，它是纯Python实现，执行速度更快，但只支持Android。

## 2. 请描述你设计的App自动化测试框架的整体架构

**回答话术：**

我的框架分为五层：

**第一层是Page层**，每个页面一个PO类，封装元素定位和操作方法。

**第二层是TestCase层**，编写测试场景，调用Page层方法。

**第三层是Base层**，封装driver初始化、公共操作如滑动、截图、等待等。

**第四层是Config层**，管理设备配置、desired_capabilities、包名等。

**第五层是Utils层**，提供日志、断言、数据处理等工具方法。

```
project/
├── pages/           # 页面对象层
├── testcases/       # 测试用例层
├── base/           # 基础封装层
├── config/         # 配置管理层
├── utils/          # 工具类层
└── reports/        # 测试报告
```

这样设计职责清晰，支持Android和iOS双平台。

## 3. Appium的核心原理是什么？如何与App交互？

**回答话术：**

Appium是C/S架构，工作原理是：

**第一步，测试脚本发送HTTP请求**到Appium Server。

**第二步，Appium Server解析请求**，转换为对应平台的自动化指令。

**第三步，Android平台通过UIAutomator2**，iOS平台通过XCUITest框架与App交互。

**第四步，操作结果返回给Appium Server**，再返回给测试脚本。

```python
# desired_capabilities配置
caps = {
    "platformName": "Android",
    "deviceName": "emulator-5554",
    "appPackage": "com.example.app",
    "appActivity": ".MainActivity",
    "automationName": "UiAutomator2"
}

driver = webdriver.Remote('http://localhost:4723/wd/hub', caps)
```

Appium不需要修改App源码，通过底层框架实现自动化，这是它的核心优势。

## 4. Android和iOS的元素定位方式有哪些？

**回答话术：**

**Android主要定位方式：**

**resource-id**：唯一标识，优先使用，类似Web的id。

**accessibility id**：辅助功能id，对应content-desc属性。

**xpath**：功能强大但性能较差，复杂场景使用。

**uiautomator**：Android独有，支持UiSelector语法。

```python
# resource-id定位
driver.find_element(AppiumBy.ID, "com.example:id/username")

# accessibility id定位
driver.find_element(AppiumBy.ACCESSIBILITY_ID, "登录按钮")

# xpath定位
driver.find_element(AppiumBy.XPATH, "//android.widget.Button[@text='登录']")

# uiautomator定位
driver.find_element(AppiumBy.ANDROID_UIAUTOMATOR, 
    'new UiSelector().text("登录")')
```

**iOS主要定位方式：**

**accessibility id**：对应accessibility identifier。

**class name**：通过控件类型定位。

**predicate string**：iOS独有，类似SQL查询。

**class chain**：优化版的xpath。

优先用id，其次accessibility id，避免过度使用xpath。

## 5. 如何获取App的包名和启动Activity？

**回答话术：**

有三种方式获取：

**第一种用aapt命令**：

```bash
# 获取包名和启动Activity
aapt dump badging app.apk | grep package
aapt dump badging app.apk | grep launchable-activity
```

**第二种用adb命令**：

```bash
# 启动App后查看当前Activity
adb shell dumpsys window | findstr mCurrentFocus

# 或者
adb logcat | grep ActivityManager
```

**第三种用Python自动获取**：

```python
import subprocess

def get_current_activity():
    cmd = "adb shell dumpsys window | grep mCurrentFocus"
    result = subprocess.getoutput(cmd)
    # 解析包名和Activity
    return result
```

我一般用aapt分析apk包，把配置写入config文件，自动化执行时直接读取。

## 6. 如何设计BasePage类封装公共操作？

**回答话术：**

我会在BasePage中封装所有页面的通用操作：

```python
class BasePage:
    def __init__(self, driver):
        self.driver = driver
    
    def find_element(self, locator, timeout=10):
        """查找元素，自动等待"""
        return WebDriverWait(self.driver, timeout).until(
            EC.presence_of_element_located(locator)
        )
    
    def click(self, locator):
        """点击元素"""
        self.find_element(locator).click()
    
    def input_text(self, locator, text):
        """输入文本"""
        element = self.find_element(locator)
        element.clear()
        element.send_keys(text)
    
    def get_text(self, locator):
        """获取文本"""
        return self.find_element(locator).text
    
    def swipe_up(self, duration=1000):
        """向上滑动"""
        size = self.driver.get_window_size()
        x = size['width'] * 0.5
        start_y = size['height'] * 0.8
        end_y = size['height'] * 0.2
        self.driver.swipe(x, start_y, x, end_y, duration)
    
    def swipe_to_element(self, locator, max_swipes=10):
        """滑动查找元素"""
        for _ in range(max_swipes):
            if self.is_element_exist(locator):
                return True
            self.swipe_up()
        return False
    
    def take_screenshot(self, filename):
        """截图"""
        self.driver.save_screenshot(filename)
```

所有Page类继承BasePage，复用这些方法。

## 7. 如何处理Toast提示信息的获取？

**回答话术：**

Toast是Android的临时提示，需要特殊处理：

**方法一：使用xpath定位Toast**

```python
def get_toast(driver, timeout=5):
    """获取Toast文本"""
    toast_loc = (AppiumBy.XPATH, 
        "//*[@class='android.widget.Toast']")
    
    try:
        toast = WebDriverWait(driver, timeout).until(
            EC.presence_of_element_located(toast_loc)
        )
        return toast.text
    except:
        return None

# 使用
toast_text = get_toast(driver)
assert "登录成功" in toast_text
```

**方法二：使用uiautomator定位**

```python
def get_toast_uiautomator(driver, message):
    """判断Toast是否包含指定文本"""
    toast_element = driver.find_element(
        AppiumBy.ANDROID_UIAUTOMATOR,
        f'new UiSelector().textContains("{message}")'
    )
    return toast_element.text
```

Toast时间很短，需要及时获取，建议在操作后立即断言。

## 8. 如何实现滑动操作（上下左右滑动）？

**回答话术：**

滑动操作主要用swipe方法，需要计算坐标：

```python
class SwipeUtil:
    def __init__(self, driver):
        self.driver = driver
        self.size = driver.get_window_size()
        self.width = self.size['width']
        self.height = self.size['height']
    
    def swipe_up(self, duration=1000):
        """向上滑动"""
        x = self.width * 0.5
        start_y = self.height * 0.8
        end_y = self.height * 0.2
        self.driver.swipe(x, start_y, x, end_y, duration)
    
    def swipe_down(self, duration=1000):
        """向下滑动"""
        x = self.width * 0.5
        start_y = self.height * 0.2
        end_y = self.height * 0.8
        self.driver.swipe(x, start_y, x, end_y, duration)
    
    def swipe_left(self, duration=1000):
        """向左滑动"""
        y = self.height * 0.5
        start_x = self.width * 0.8
        end_x = self.width * 0.2
        self.driver.swipe(start_x, y, end_x, y, duration)
    
    def swipe_right(self, duration=1000):
        """向右滑动"""
        y = self.height * 0.5
        start_x = self.width * 0.2
        end_x = self.width * 0.8
        self.driver.swipe(start_x, y, end_x, y, duration)
```

滑动距离和速度要合理，太快可能滑动失败，太慢影响执行效率。

## 9. 如何处理WebView和Native切换？

**回答话术：**

混合App中需要在Native和WebView之间切换：

```python
def switch_to_webview(driver, timeout=10):
    """切换到WebView"""
    # 等待WebView加载
    WebDriverWait(driver, timeout).until(
        lambda d: len(d.contexts) > 1
    )
    
    # 获取所有context
    contexts = driver.contexts
    print(f"可用contexts: {contexts}")
    
    # 切换到WebView
    for context in contexts:
        if 'WEBVIEW' in context:
            driver.switch_to.context(context)
            print(f"已切换到: {context}")
            break

def switch_to_native(driver):
    """切换回Native"""
    driver.switch_to.context('NATIVE_APP')
    print("已切换到Native")

# 使用示例
switch_to_webview(driver)
driver.find_element(By.ID, "username").send_keys("test")  # WebView定位
switch_to_native(driver)
driver.find_element(AppiumBy.ID, "com.example:id/btn").click()  # Native定位
```

WebView中可以用Web元素定位方式，切换context是关键。

## 10. 如何实现App的安装、卸载和启动？

**回答话术：**

Appium和adb都可以实现：

**使用Appium的Desired Capabilities：**

```python
# 自动安装并启动
caps = {
    "platformName": "Android",
    "deviceName": "device_id",
    "app": "/path/to/app.apk",  # 自动安装
    "noReset": False,  # 重置App数据
    "fullReset": True,  # 卸载重装
}

# 不安装，直接启动已安装的App
caps = {
    "appPackage": "com.example.app",
    "appActivity": ".MainActivity",
    "noReset": True,  # 不重置，保留数据
}
```

**使用adb命令：**

```python
import subprocess

def install_app(apk_path):
    """安装App"""
    cmd = f"adb install -r {apk_path}"  # -r覆盖安装
    subprocess.run(cmd, shell=True)

def uninstall_app(package_name):
    """卸载App"""
    cmd = f"adb uninstall {package_name}"
    subprocess.run(cmd, shell=True)

def start_app(package, activity):
    """启动App"""
    cmd = f"adb shell am start -n {package}/{activity}"
    subprocess.run(cmd, shell=True)

def stop_app(package):
    """关闭App"""
    cmd = f"adb shell am force-stop {package}"
    subprocess.run(cmd, shell=True)
```

自动化测试建议每次都重置App数据，保证用例独立性。

## 11. 如何处理权限弹窗（定位、相机、通知等）？

**回答话术：**

权限弹窗有两种处理方式：

**方法一：在代码中处理弹窗**

```python
def handle_permission_alert(driver):
    """处理权限弹窗"""
    try:
        # Android系统弹窗
        allow_btn = driver.find_element(
            AppiumBy.ID, "com.android.packageinstaller:id/permission_allow_button"
        )
        allow_btn.click()
    except:
        pass

# 启动App后立即处理
driver = webdriver.Remote('http://localhost:4723/wd/hub', caps)
handle_permission_alert(driver)
```

**方法二：通过Capabilities自动授权（推荐）**

```python
caps = {
    "platformName": "Android",
    "appPackage": "com.example.app",
    "appActivity": ".MainActivity",
    "autoGrantPermissions": True,  # 自动授予所有权限
}
```

**方法三：通过adb预先授权**

```bash
adb shell pm grant com.example.app android.permission.CAMERA
adb shell pm grant com.example.app android.permission.ACCESS_FINE_LOCATION
```

推荐用autoGrantPermissions，简单可靠。

## 12. 如何实现列表滑动查找元素？

**回答话术：**

列表滑动查找需要循环滑动直到找到目标元素：

```python
def find_element_by_swipe(driver, locator, max_swipes=10):
    """滑动查找元素"""
    for i in range(max_swipes):
        try:
            element = driver.find_element(*locator)
            return element
        except:
            # 未找到，继续滑动
            swipe_up(driver)
    
    raise Exception(f"滑动{max_swipes}次仍未找到元素")

def find_element_by_text(driver, text, max_swipes=10):
    """通过文本滑动查找"""
    for i in range(max_swipes):
        try:
            element = driver.find_element(
                AppiumBy.ANDROID_UIAUTOMATOR,
                f'new UiSelector().text("{text}")'
            )
            return element
        except:
            swipe_up(driver)
    return None

# 使用示例
element = find_element_by_text(driver, "目标商品名称")
element.click()
```

注意要设置最大滑动次数，避免无限循环。

## 13. 如何实现多设备并发测试？

**回答话术：**

多设备并发需要启动多个Appium Server，每个设备连接一个：

```python
# conftest.py
import pytest

devices = [
    {"udid": "device1", "port": 4723},
    {"udid": "device2", "port": 4725},
]

@pytest.fixture(params=devices)
def driver(request):
    device = request.param
    caps = {
        "platformName": "Android",
        "udid": device["udid"],
        "appPackage": "com.example.app",
        "appActivity": ".MainActivity",
        "systemPort": 8200 + devices.index(device),  # 避免端口冲突
    }
    
    driver = webdriver.Remote(
        f'http://localhost:{device["port"]}/wd/hub',
        caps
    )
    yield driver
    driver.quit()

# 执行
pytest -n 2  # 两个进程并发
```

**启动多个Appium Server：**

```bash
appium -p 4723 -bp 4724 -U device1
appium -p 4725 -bp 4726 -U device2
```

关键是端口号和systemPort不能冲突。

## 14. 如何处理图片验证码？

**回答话术：**

图片验证码有三种处理方式：

**方法一：截图后OCR识别**

```python
from PIL import Image
import pytesseract

def recognize_captcha(driver):
    """识别验证码"""
    # 截图
    driver.save_screenshot("screen.png")
    
    # 获取验证码元素位置
    element = driver.find_element(AppiumBy.ID, "captcha_img")
    location = element.location
    size = element.size
    
    # 裁剪验证码图片
    img = Image.open("screen.png")
    left = location['x']
    top = location['y']
    right = left + size['width']
    bottom = top + size['height']
    captcha = img.crop((left, top, right, bottom))
    
    # OCR识别
    code = pytesseract.image_to_string(captcha)
    return code.strip()
```

**方法二：集成打码平台**

```python
def get_captcha_from_api(image_base64):
    """调用打码平台API"""
    response = requests.post(
        "http://api.captcha.com/recognize",
        json={"image": image_base64}
    )
    return response.json()["code"]
```

**方法三：测试环境绕过验证码**

让开发提供测试账号或万能验证码，这是最推荐的方式。

## 15. 如何实现Android和iOS双平台兼容？

**回答话术：**

通过配置和条件判断实现双平台兼容：

```python
# config.yaml
android:
  platformName: Android
  deviceName: emulator-5554
  appPackage: com.example.app
  appActivity: .MainActivity

ios:
  platformName: iOS
  deviceName: iPhone 13
  bundleId: com.example.app

# base_page.py
class BasePage:
    def __init__(self, driver):
        self.driver = driver
        self.platform = driver.capabilities['platformName']
    
    def find_element_compatible(self, android_locator, ios_locator):
        """双平台元素定位"""
        if self.platform == 'Android':
            return self.driver.find_element(*android_locator)
        else:
            return self.driver.find_element(*ios_locator)

# page对象
class LoginPage(BasePage):
    def __init__(self, driver):
        super().__init__(driver)
        
        # 定义双平台元素
        if self.platform == 'Android':
            self.username_input = (AppiumBy.ID, "com.example:id/username")
        else:
            self.username_input = (AppiumBy.ACCESSIBILITY_ID, "username")
    
    def input_username(self, username):
        element = self.driver.find_element(*self.username_input)
        element.send_keys(username)
```

关键是抽象公共操作，差异化部分用条件判断。

## 16. 如何实现失败重跑和失败截图？

**回答话术：**

使用pytest插件实现失败重跑和截图：

```python
# conftest.py
@pytest.hookimpl(hookwrapper=True, tryfirst=True)
def pytest_runtest_makereport(item):
    outcome = yield
    report = outcome.get_result()
    
    if report.when == "call" and report.failed:
        driver = item.funcargs.get('driver')
        if driver:
            # 失败截图
            timestamp = time.strftime("%Y%m%d_%H%M%S")
            screenshot_path = f"screenshots/{item.name}_{timestamp}.png"
            driver.save_screenshot(screenshot_path)
            
            # 附加到Allure报告
            with open(screenshot_path, 'rb') as f:
                allure.attach(
                    f.read(),
                    name="失败截图",
                    attachment_type=allure.attachment_type.PNG
                )

# pytest.ini
[pytest]
reruns = 2  # 失败重跑2次
reruns_delay = 1  # 重跑间隔1秒
```

也可以对单个用例设置重跑：

```python
@pytest.mark.flaky(reruns=3)
def test_unstable_feature(driver):
    pass
```

## 17. 如何进行弱网络测试？

**回答话术：**

弱网络测试有两种方式：

**方法一：使用Appium的网络模拟**

```python
# 设置网络类型
driver.set_network_connection(6)  # 6表示WiFi+数据

# 网络类型常量
# 0: 无网络
# 1: 飞行模式
# 2: 仅WiFi
# 4: 仅数据
# 6: WiFi+数据

# 断网测试
driver.set_network_connection(0)
# 执行操作，验证无网络提示
driver.set_network_connection(6)  # 恢复网络
```

**方法二：使用Charles或Fiddler代理**

```python
caps = {
    "platformName": "Android",
    "proxy": {
        "proxyType": "manual",
        "httpProxy": "192.168.1.100:8888",  # Charles代理地址
    }
}
```

在Charles中设置限速、丢包等弱网络场景。

**方法三：使用adb命令限速**

```bash
# 限制网速
adb shell tc qdisc add dev wlan0 root netem delay 500ms
```

## 18. 如何获取App性能数据（CPU、内存、流量）？

**回答话术：**

通过adb命令获取App性能数据：

```python
import subprocess

class PerformanceMonitor:
    def __init__(self, package_name):
        self.package = package_name
    
    def get_cpu_usage(self):
        """获取CPU使用率"""
        cmd = f"adb shell top -n 1 | grep {self.package}"
        result = subprocess.getoutput(cmd)
        # 解析CPU数据
        cpu = result.split()[2]  # 根据实际输出调整
        return cpu
    
    def get_memory_usage(self):
        """获取内存使用"""
        cmd = f"adb shell dumpsys meminfo {self.package}"
        result = subprocess.getoutput(cmd)
        # 解析内存数据
        lines = result.split('\n')
        for line in lines:
            if 'TOTAL' in line:
                memory = line.split()[1]
                return f"{int(memory)/1024:.2f} MB"
    
    def get_network_usage(self):
        """获取网络流量"""
        cmd = f"adb shell cat /proc/net/xt_qtaguid/stats | grep {self.package}"
        result = subprocess.getoutput(cmd)
        # 解析流量数据
        return result

# 使用示例
monitor = PerformanceMonitor("com.example.app")

# 测试前记录基线
baseline_memory = monitor.get_memory_usage()

# 执行测试...

# 测试后对比
current_memory = monitor.get_memory_usage()
assert current_memory < baseline_memory * 1.5  # 内存增长不超过50%
```

也可以用Appium的性能日志：

```python
caps = {
    "enablePerformanceLogging": True
}
logs = driver.get_log('performance')
```

## 19. 如何实现App启动时间测试？

**回答话术：**

测试启动时间主要用adb命令：

```python
import subprocess
import re

def measure_app_launch_time(package, activity):
    """测量App启动时间"""
    # 先关闭App
    subprocess.run(f"adb shell am force-stop {package}", shell=True)
    
    # 启动并获取时间
    cmd = f"adb shell am start -W -n {package}/{activity}"
    result = subprocess.getoutput(cmd)
    
    # 解析启动时间
    # TotalTime: 总启动时间
    total_time = re.findall(r'TotalTime: (\d+)', result)
    if total_time:
        return int(total_time[0])
    return None

# 多次测试取平均值
launch_times = []
for i in range(5):
    time = measure_app_launch_time("com.example.app", ".MainActivity")
    launch_times.append(time)
    print(f"第{i+1}次启动时间: {time}ms")

avg_time = sum(launch_times) / len(launch_times)
print(f"平均启动时间: {avg_time}ms")

# 断言启动时间
assert avg_time < 3000, f"启动时间{avg_time}ms超过3秒"
```

冷启动和热启动要分别测试。

## 20. App自动化测试的最佳实践有哪些？

**回答话术：**

我总结了几点最佳实践：

**第一是元素定位稳定性**，优先用resource-id，避免用xpath的索引定位，多用text或content-desc。

**第二是等待机制**，用显式等待WebDriverWait，不用固定sleep，每个操作后等待页面稳定。

**第三是用例独立性**，每个用例独立运行，测试前reset App，清理数据，避免用例间依赖。

**第四是异常处理**，处理好权限弹窗、网络异常、崩溃等场景，失败自动截图记录现场。

**第五是POM模式**，页面元素和业务逻辑分离，一个页面一个PO类。

**第六是参数化数据驱动**，测试数据外部管理，支持批量执行。

**第七是CI集成**，连接真机或云测平台，定时执行冒烟测试，失败及时通知。

**第八是性能监控**，关注启动时间、内存、CPU，提前发现性能问题。

**第九是日志管理**，记录详细的操作日志和设备日志，便于问题定位。

**第十是合理分层**，冒烟、回归、专项测试分开管理，根据场景选择执行。

最重要的是根据项目特点灵活调整，持续优化框架。

---
