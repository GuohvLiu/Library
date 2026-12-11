---
title: CMake 篇
summary: C/C++ 项目的构建流程：CMakeLists 写什么、怎么编、产物在哪
updated: 2026-12-10
---

:::lead
CMake 不编译，它生成"能让编译器看懂的工程文件"，然后再去编
:::

## 三步

```bash
cmake -B build -S .
cmake --build build
./build/my_app
```

```text
第一条   配置，生成构建文件放进 build/
第二条   编译链接
第三条   运行
```

**`build` 目录必须单独**，不要在源码目录里编。

## 一份最小的 CMakeLists.txt

```cmake
cmake_minimum_required(VERSION 3.15)
project(my_app CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(my_app
  src/main.cpp
  src/util.cpp
)
```

## 头文件路径

```cmake
target_include_directories(my_app PRIVATE include)
```

## 链接库

```cmake
target_link_libraries(my_app PRIVATE pthread)
find_package(OpenCV REQUIRED)
target_link_libraries(my_app PRIVATE ${OpenCV_LIBS})
```

## 加编译选项

```cmake
target_compile_options(my_app PRIVATE -Wall -Wextra)
```

## 几个源文件自动收集

```cmake
file(GLOB SOURCES "src/*.cpp")
add_executable(my_app ${SOURCES})
```

**GLOB 不在文件变化时自动重新配置**，加了新文件要重新跑一次 cmake。

## Debug 与 Release

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release
```

```text
Debug      有调试信息，不优化，慢
Release    优化，无调试信息，快
```

## 依赖第三方库

```cmake
include(FetchContent)
FetchContent_Declare(
  fmt
  GIT_REPOSITORY https://github.com/fmtlib/fmt.git
  GIT_TAG 10.2.1
)
FetchContent_MakeAvailable(fmt)

target_link_libraries(my_app PRIVATE fmt::fmt)
```

**比手动下载解压省事，也能锁版本。**

## Windows 上要注意

```text
VS 的生成器默认多配置
构建类型用 --config 指定，而不是 CMAKE_BUILD_TYPE
```

## 怎么知道它出错了

- **`cmake .` 在源码目录里跑**：一堆中间文件混进源码
- **改了 CMakeLists 没生效**：没重新配置
- **找不到头文件**：`target_include_directories` 路径不对
- **链接报 undefined reference**：函数声明了但没编进目标
- **Windows 上 Release 没优化**：用了 `CMAKE_BUILD_TYPE` 而不是 `--config`
- **换台机器编不过**：依赖了本机特有的库路径
