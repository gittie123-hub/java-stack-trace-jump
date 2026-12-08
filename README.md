# java-stack-trace-jump README

This is the README for your extension "java-stack-trace-jump". After writing up a brief description, we recommend including the following sections.

## Demo

![VS Code jumps to the payments CustomerService at line 16](./demo.gif)

Java Stack Trace Jump opens the source file and line from a Java stack trace frame. When multiple files share a name, it checks their Java package declarations to find the right one.

1. Run **Java Stack Trace Jump: Go to Frame** from the VS Code Command Palette.
2. Paste this frame and press Enter.

   ```text
   at my.module/com.example.payments.CustomerService.findCustomer(CustomerService.java:10)
   ```

The demo workspace contains two files named `CustomerService.java`. VS Code opens `payments/CustomerService.java` at line 10 because it declares `com.example.payments`. If multiple files remain possible, the extension asks you to choose.


