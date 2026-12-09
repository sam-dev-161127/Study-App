import SwiftUI
import WebKit

struct Reader: UIViewRepresentable {
    let ids: [String]
    func makeCoordinator() -> Coordinator { Coordinator(ids) }
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.websiteDataStore = .nonPersistent()
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        if let file = Bundle.main.url(forResource: "reader", withExtension: "html"),
           let html = try? String(contentsOf: file, encoding: .utf8) {
            view.loadHTMLString(html, baseURL: URL(string: "https://org.studygate.app/"))
        }
        return view
    }
    func updateUIView(_ view: WKWebView, context: Context) {}
    class Coordinator: NSObject, WKNavigationDelegate {
        let ids: Set<String>
        var loaded = false
        init(_ ids: [String]) { self.ids = Set(ids) }
        func webView(_ view: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let frame = action.targetFrame, let url = action.request.url else { decisionHandler(.cancel); return }
            let local = frame.isMainFrame && !loaded && (url.absoluteString == "about:blank" || url.host == "org.studygate.app")
            let embed = !frame.isMainFrame && url.scheme == "https" && url.host == "www.youtube-nocookie.com" && url.path.hasPrefix("/embed/")
            decisionHandler(local || embed ? .allow : .cancel)
        }
        func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
            guard !loaded else { return }
            loaded = true
            for id in ids {
                guard id.range(of: "^UC[A-Za-z0-9_-]{22}$", options: .regularExpression) != nil,
                      let url = URL(string: "https://www.youtube.com/feeds/videos.xml?channel_id=" + id) else { continue }
                var req = URLRequest(url: url)
                req.timeoutInterval = 10
                URLSession.shared.dataTask(with: req) { [weak view] data, response, _ in
                    let ok = (response as? HTTPURLResponse)?.statusCode == 200
                    let xml = ok ? data.flatMap { $0.count <= 1048576 ? String(data: $0, encoding: .utf8) : nil } : nil
                    DispatchQueue.main.async { view?.callAsyncJavaScript("receive(id, xml)", arguments: ["id": id, "xml": xml ?? ""], in: nil, in: .page, completionHandler: nil) }
                }.resume()
            }
        }
    }
}
