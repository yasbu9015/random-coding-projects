from lxml import html, etree

def convertHTMLtoXHTML():
    file = "htmlFiles/the_important_part.html"

    with open(file, 'r', encoding='utf-8') as inp:
        htmldoc = html.fromstring(inp.read())

    with open("output.xhtml", 'wb') as out:
        out.write(etree.tostring(htmldoc))