---
title: 业务测试：接口测试
date: 2026-04-28
lang: zh-cn
parent: Interview/Testing/
---

> 原文来源：[小林coding — 业务测试面试题（六.接口测试）](https://www.xiaolincoding.com/interview/business_testing.html)

## **1. 什么是接口测试？为什么要做接口测试？**

**答：** 接口测试是测试系统组件间接口的一种测试，主要用于验证不同系统模块或服务之间的数据交换、传递和控制管理过程。

- **重要性：**
  - **早期介入：** 可在UI未开发完成时进行，缩短项目周期。
  - **高性价比：** 接口Bug修复成本远低于后期UI层修复的成本。
  - **定位精准：** 能更快速、准确地定位是前端还是后端问题。
  - **覆盖全面：** 可覆盖一些UI测试无法覆盖的场景（如异常参数、性能瓶颈）。
  - **系统安全：** 是保障系统安全的第一道重要防线。

## **2. 请列举常见的接口类型。**

**答：**

- **HTTP/HTTPS API (RESTful / RESTless)：** 最常见的基于Web的接口。
- **RPC (Remote Procedure Call)：** 如 gRPC, Dubbo， 性能更高，常用于微服务内部调用。
- **WebService (SOAP)：** 基于XML，协议较重，常见于传统企业级应用。
- **GraphQL：** 一种查询语言，允许客户端精确指定需要的数据，避免了Over-fetching和Under-fetching。

## **3. 什么是RESTful API？它的核心原则是什么？**

**答：** RESTful API是一种基于HTTP协议，遵循REST（Representational State Transfer）架构风格的API设计规范。

- **核心原则：**
  - **无状态（Stateless）：** 每次请求都必须包含处理该请求所需的所有信息。
  - **统一接口（Uniform Interface）：** 使用标准的HTTP方法（GET, POST, PUT, DELETE等）对资源进行操作。
  - **资源导向（Resource-Based）：** 将数据或服务抽象为资源，每个资源有唯一的URI（如 `/users/123`）。
  - **可缓存（Cachable）：** 响应应明确表明是否可缓存，以提高性能。
  - **分层系统（Layered System）：** 客户端无需关心是否直接连接最终服务器。

## **4. 请解释HTTP请求的组成。**

**答：** 一个HTTP请求包含：

- **请求行（Request Line）：** 包含请求方法（GET/POST等）、请求的URI、HTTP协议版本。
- **请求头（Request Headers）：** 包含关于请求的元信息，如 `Host`, `User-Agent`, `Content-Type`, `Authorization`, `Cookie`。
- **请求体（Request Body）：** 可选，通常在POST、PUT等方法中携带发送给服务器的数据。

## **5. 请解释HTTP响应的组成。**

**答：** 一个HTTP响应包含：

- **状态行（Status Line）：** 包含HTTP协议版本、状态码（如200, 404）、状态消息（如OK, Not Found）。
- **响应头（Response Headers）：** 包含关于响应的元信息，如 `Content-Type`, `Content-Length`, `Set-Cookie`, `Server`。
- **响应体（Response Body）：** 服务器返回的实际数据，如HTML、JSON、XML等。

## **6. 请列出常见的HTTP方法及其用途。**

**答：**

- **GET：** 请求获取指定的资源。应是幂等的（多次调用效果相同）。
- **POST：** 向指定资源提交数据，请求服务器处理（例如创建新资源）。通常不是幂等的。
- **PUT：** 向指定资源位置上传其最新内容（用于更新整个资源）。应是幂等的。
- **DELETE：** 请求服务器删除指定的资源。
- **PATCH：** 对资源进行局部更新（而非PUT的整体更新）。

## **7. 什么是幂等性（Idempotence）？哪些HTTP方法是幂等的？**

**答：** 幂等性是指一次和多次请求某一个资源应该具有同样的副作用。

- **幂等方法：** **GET**, **PUT**, **DELETE**, **HEAD**, **OPTIONS**。
- **非幂等方法：** **POST**, **PATCH**。
- **测试意义：** 测试幂等方法时，可以放心地重试请求而不用担心产生重复数据等意外后果。

## **8. 请解释常见的HTTP状态码及其含义。**

**答：**

- **1xx (信息性)：** 请求已被接收，继续处理。
- **2xx (成功)：**
  - **200 OK：** 请求成功。
  - **201 Created：** 资源创建成功。
  - **204 No Content：** 请求成功，但无返回内容。
- **3xx (重定向)：**
  - **301 Moved Permanently：** 资源被永久移动。
  - **302 Found：** 资源被临时移动。
- **4xx (客户端错误)：**
  - **400 Bad Request：** 请求语法错误。
  - **401 Unauthorized：** 需要身份验证。
  - **403 Forbidden：** 服务器理解请求但拒绝执行（无权限）。
  - **404 Not Found：** 资源不存在。
- **5xx (服务器错误)：**
  - **500 Internal Server Error：** 服务器内部错误。
  - **502 Bad Gateway：** 网关或代理服务器从上游服务器收到无效响应。
  - **503 Service Unavailable：** 服务暂时不可用。

## **9. 请列举常见的接口参数类型。**

**答：**

- **Query Parameters (查询参数)：** 出现在URL `?` 之后，如 `/users?page=1&size=10`。
- **Path Parameters (路径参数)：** 作为URL路径的一部分，如 `/users/{userId}`。
- **Request Body (请求体)：** 通常在POST/PUT请求中，格式可以是JSON、XML、form-data等。
- **Headers (请求头)：** 用于传递认证信息（如Token）、内容类型等。

## **10. 什么是Cookie和Session？它们在接口测试中如何体现？**

**答：**

- **Cookie：** 一小段存储在客户端的文本信息，每次请求时会自动携带。接口测试中，可通过抓包工具查看 `Cookie` 请求头，或使用工具管理Cookie。
- **Session：** 存储在服务器端的用户状态信息，通过一个唯一的Session ID来标识，该ID通常通过Cookie传递。
- **测试体现：** 测试需要登录的接口时，通常先调用登录接口，获取服务器返回的Cookie/Session ID（或在响应头中以Token形式返回），然后在后续请求的Header中带上它（如 `Authorization: Bearer <token>` 或 `Cookie: sessionid=xxx`）。

## **11. 什么是Token（常用于JWT）？它与Session的区别是什么？**

**答：**

- **Token (如JWT)：** 一个自包含的令牌，其中编码了用户身份等信息，通常由服务器签发，客户端保存并在后续请求中携带。服务器无需保存会话状态，仅需验证Token的有效性即可。
- **区别：**
  - **存储位置：** Session存储在服务器端，Token存储在客户端。
  - **扩展性：** Token更适合分布式架构，因为它是无状态的；Session在集群环境下需要做共享。
  - **安全性：** Token一旦签发，在有效期内无法废止（除非服务器增加黑名单机制）。

## **12. 接口测试的常用工具有哪些？**

**答：**

- **图形化工具：** **Postman**, **Insomnia** (用于功能测试、调试、Mock)。
- **命令行工具：** **cURL** (强大的命令行HTTP客户端)。
- **性能测试工具：** **JMeter**, **LoadRunner**, **Gatling**, **k6**。
- **自动化测试框架：** **RestAssured** (Java), **Requests** + **Pytest** (Python), **HttpClient** (Java)。

## **13. 你更倾向于用Postman还是代码做接口测试？为什么？**

**答：** 这是一个没有标准答案的问题，考察对工具的理解和应用场景的判断。

- **Postman：** 适合**快速单次请求调试、接口文档编写、协作分享、简单的自动化流程（Collection Runner）和Mock Server**。优点是上手快，可视化好。
- **代码（如RestAssured）：** 适合**复杂的逻辑测试、数据驱动测试、集成到CI/CD流程、性能测试和大型自动化测试项目**。优点是更灵活、强大，易于版本控制和持续集成。
- **结论：** 两者互补。前期探索和调试用Postman，后期系统化、自动化的测试用例用代码实现。

## **14. 什么是Mock？它在接口测试中有什么作用？**

**答：** Mock是指模拟一个对象或服务的行为，返回预定义的响应。

- **作用：**
  - **解耦依赖：** 当被测接口依赖的第三方服务或下游服务未开发完成、不稳定、有调用限制或费用时，可用Mock替代。
  - **模拟异常：** 轻松模拟各种异常响应（如超时、5xx错误），测试被测系统的容错能力。
  - **提高效率：** 避免搭建复杂的测试环境，加速测试执行。

## **15. 如何设计一个好的接口测试用例？**

**答：** 应从以下方面考虑：

- **功能验证：** 正向用例（参数正确，验证功能正常）。
- **参数验证：**
  - **必填字段：** 缺失必填参数。
  - **参数类型：** 参数类型错误（如数字传字符串）。
  - **参数边界：** 参数长度、大小、范围的边界值。
  - **非法参数：** 传入非法值、特殊字符、SQL注入字符串等。
- **业务逻辑验证：** 验证业务规则和状态跃迁（如订单状态从“未支付”到“已支付”）。
- **错误码验证：** 验证各种异常情况下返回的错误码和消息是否正确、友好。
- **安全验证：** 权限控制、敏感信息加密、SQL注入等。
- **性能验证：** 接口响应时间是否符合要求。

## **16. 在Postman中，如何管理测试环境变量和环境？**

**答：**

- **环境（Environments）：** 可以创建多个环境（如dev, staging, prod），每个环境包含一组**变量**（如 `base_url`, `username`）。
- **变量使用：** 在请求的URL、Header、Body中使用 `` 语法引用变量。
- **优势：** 只需切换环境，即可快速在不同测试环境之间切换，无需修改每个请求。

## **17. 在Postman中，如何编写自动化测试脚本？**

**答：** 在请求的 **Tests** 标签页中，使用JavaScript编写。

- **示例脚本：**

  ```javascript
  // 检查状态码是否为200
  pm.test("Status code is 200", function () {
      pm.response.to.have.status(200);
  });

  // 检查响应体中包含某个字符串
  pm.test("Body contains success", function () {
      pm.expect(pm.response.text()).to.include("success");
  });

  // 将响应中的JSON数据解析，并检查特定字段值
  var jsonData = pm.response.json();
  pm.test("Check user id", function () {
      pm.expect(jsonData.userId).to.eql(1);
  });

  // 将响应中的token设置为环境变量，供后续请求使用
  pm.environment.set("auth_token", jsonData.token);
  ```

## **18. 在Postman中，如何使用Collection Runner？**

**答：** Collection Runner用于批量运行一个Collection中的所有请求。

- **步骤：**
  1. 选择一个Collection，点击 **Run**。
  2. 选择环境、迭代次数、延迟等。
  3. 可以为每次迭代提供不同的测试数据（通过Data文件，如CSV或JSON）。
  4. 运行后查看结果摘要，包括通过/失败的测试脚本和请求详情。

## **19. 如何使用cURL命令发送一个带JSON体的POST请求？**

**答：**

```bash
curl -X POST \
  https://api.example.com/users \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -d '{
    "name": "John Doe",
    "email": "john@example.com"
  }'
```

- `-X POST`: 指定请求方法。
- `-H`: 添加请求头。
- `-d`: 指定请求体数据。

## **20. 什么是JSON Schema？它在接口测试中有什么用？**

**答：** JSON Schema是一种用于描述和验证JSON数据结构的标准。

- **作用：**
  - **响应验证：** 自动验证API返回的JSON结构是否符合预期（字段是否存在、类型是否正确、是否必填等），比手动写 `pm.expect` 更强大和高效。
  - **文档：** 作为数据契约，清晰地定义了请求和响应的数据结构。

## **21. 如何在Postman或RestAssured中使用JSON Schema进行验证？**

**答：**

- **Postman：** 在Tests标签页中，可以使用 `tv4` 库进行验证。

  ```javascript
  var schema = {
    "type": "object",
    "properties": {
      "id": {"type": "number"},
      "name": {"type": "string"}
    },
    "required": ["id", "name"]
  };
  var jsonData = pm.response.json();
  pm.test('Schema is valid', function() {
      pm.expect(tv4.validate(jsonData, schema)).to.be.true;
  });
  ```
- **RestAssured (Java)：** 使用 `body(matchesJsonSchemaInClasspath("schema.json"))` 进行验证。

## **22. 请简述如何使用RestAssured编写一个基本的接口测试用例。**

**答：** (Java示例)

```java
import static io.restassured.RestAssured.*;
import static org.hamcrest.Matchers.*;

public class ApiTest {
    @Test
    public void testGetUser() {
        given().
            header("Authorization", "Bearer token123").
            param("page", 2).
        when().
            get("https://api.example.com/users").
        then().
            statusCode(200).
            body("data[0].email", equalTo("eve.holt@reqres.in")).
            body("data.size()", equalTo(6));
    }
}
```

## **24. 如何测试文件上传接口？**

**答：**

- **Postman：** 在Body中选择 `form-data`，key选择`File`类型，然后选择要上传的文件。
- **RestAssured：**

  ```java
  given().
      multiPart(new File("/path/to/file.txt")).
  when().
      post("/upload").
  then().
      statusCode(200);
  ```
- **测试点：** 文件类型限制、文件大小限制、重复上传、上传后的文件完整性验证。

## **25. 如何测试文件下载接口？**

**答：**

- **RestAssured：** 需要处理二进制流响应。

  ```java
  byte[] bytes = given()
                   .when()
                   .get("/download")
                   .then()
                   .extract().asByteArray();
  // 将bytes写入到本地文件，并验证文件MD5等
  ```
- **测试点：** 下载文件是否完整（校验MD5/SHA）、下载速度、下载后的文件内容是否正确。

## **26. 接口测试中发现一个Bug，如何定位是前端还是后端的问题？**

**答：**

1. **查看接口响应：** 使用抓包工具（Fiddler/Charles）或浏览器开发者工具（Network面板），捕获前端发出的请求和后端返回的响应。
2. **检查请求：** 检查前端发出的**请求**是否正确（URL、方法、Header、Body参数）。如果请求本身就不对，是**前端问题**。
3. **检查响应：** 如果请求正确，但**响应**错误（状态码非2xx、返回了错误信息、数据不对），则是**后端问题**。
4. **直接调用接口：** 用Postman等工具绕过前端，直接用相同的参数请求接口。如果问题复现，基本可断定是后端问题；如果正常，则可能是前端处理响应有误或时机不对。

## **27. 什么是Swagger/OpenAPI？它对你做接口测试有什么帮助？**

**答：** Swagger/OpenAPI是一种用于描述RESTful API的规范，通常以一个YAML或JSON文件呈现。

- **帮助：**
  - **接口文档：** 提供权威、实时、可交互的接口文档，无需手动维护。
  - **生成代码：** 可以自动生成客户端SDK和服务器端桩代码。
  - **测试：** Postman等工具可以直接导入Swagger文档，快速生成API请求集合，极大提高了测试用例编写效率。

## **28. 什么是GraphQL？它与RESTful API测试有何不同？**

**答：** GraphQL是一种查询语言，客户端可以精确指定需要的数据字段。

- **测试不同点：**
  - **单一端点：** 所有请求都发送到同一个端点（如 `/graphql`），而非不同的URI。
  - **请求体：** 请求类型是 `POST`，Body中包含 `query`（查询）或 `mutation`（变更）语句。
  - **测试重点：** 需要测试不同的查询组合、字段嵌套深度、查询性能（避免过度查询）。

## **29. 如何测试一个需要鉴权的接口？**

**答：**

1. 首先调用**登录接口**，获取认证凭证（Token/Cookie）。
2. 在后续请求的**Header**中带上这个凭证。
  - **Bearer Token:** `Authorization: Bearer <your_token>`
  - **Cookie:** 工具通常会自动管理。
  - **API Key:** `X-API-Key: <your_key>`
3. 测试**鉴权失败**的场景：不带Token、带错误的Token、带过期的Token，验证是否返回401/403错误。

## **30. 如何设计用例来测试接口的幂等性？**

**答：** 针对幂等方法（如PUT, DELETE）：

- **用例：** 使用完全相同的参数，连续发送**两次或多次**请求。
- **预期：** 除第一次请求外，后续所有请求都应返回与第一次**相同的成功状态**（如200），并且对系统资源产生的**副作用应与第一次请求后的状态完全一致**（例如，不会创建出两条重复数据）。

## **31. 在微服务架构下，接口测试面临哪些挑战？如何应对？**

**答：**

- **挑战：**
  - **服务依赖：** 服务众多，依赖复杂，环境搭建困难。
  - **数据一致性：** 测试数据需要在多个服务间保持一致。
  - **版本兼容：** 服务独立部署，版本兼容性测试变得重要。
- **应对：**
  - **Mock & Stub：** 大量使用Mock来隔离被测服务，模拟其依赖的服务。
  - **契约测试（Contract Testing）：** 确保消费者和提供者之间的接口契约（如OpenAPI文档）得到遵守，是比集成测试更轻量的选择。
  - **API网关测试：** 集中测试网关的路由、认证、限流等策略。
  - **容器化：** 使用Docker等容器技术快速搭建和复制测试环境。

---
