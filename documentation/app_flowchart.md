flowchart TD
    Start[User] --> Home[Home Page]
    Home --> Career[Career Plan Interface]
    Home --> Chat[Chat Interface]
    Career --> CallCP[Call api slash career dash plan]
    Chat --> CallChat[Call api slash chat]
    CallCP --> AIService[AI Integration Layer]
    CallChat --> AIService
    AIService --> CPResponse[Career Plan Response]
    AIService --> ChatResponse[Chat Response]
    CPResponse --> DisplayCP[Display Career Plan]
    ChatResponse --> DisplayChat[Display Chat Message]