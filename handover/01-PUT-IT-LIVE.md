# Put Paintlark in Tarnfield's Cloudflare account

## Good news first
- **About 10 minutes**, plus 5 more for the optional nice address.
- **R0.** Cloudflare Pages is free.
- **Nothing breaks.** Josh's preview keeps working the whole time. The main site, tarnfieldstudio.com, isn't touched: adding a sub-address doesn't change it or your email.
- **It stays hidden from Google.** The zip tells search engines to stay away, because Paintlark is made up and shouldn't turn up in searches.

## What you need
- [ ] A **computer** with a web browser. A phone won't do, because you drag a file.
- [ ] Your login for the **Cloudflare account that has tarnfieldstudio.com** in it.
- [ ] The file **paintlark-website.zip** from this pack.

Button names are in **bold**, as you'll see them. Cloudflare sometimes changes a word, so look for the closest match.

---

## Part A: upload the site (5 minutes)
1. Go to **https://dash.cloudflare.com** and log in.
2. Click **Workers & Pages** in the menu on the left.
3. Click **Create application** (or **Create**).
4. Choose **Pages**, then **Drag and drop your files** (it may say **Upload assets**). Click **Get started**.
5. In **Project name**, type: **paintlark-sample**
6. Click **Create project**.
7. Drag **paintlark-website.zip** into the box. No need to unzip it.
   - If it asks for a folder instead: right-click the zip, choose **Extract All**, then drag the folder that appears.
8. Wait for the upload to finish, then click **Deploy site** (or **Save and Deploy**).

You'll see a web address ending in **.pages.dev**, like `paintlark-sample.pages.dev`. **Write it down.**

## Part B: check it (2 minutes)
Open your new address on your **phone**. Check that:
- [ ] The room picture loads, and the line "Sample design by Tarnfield. Paintlark isn't a real business." is at the top.
- [ ] Tapping a colour makes the roller repaint the wall (it takes about 4 seconds, on purpose).
- [ ] The quote builder near the bottom makes a WhatsApp message.
- [ ] The footer says "Sample design by Tarnfield" too.

All good? It's live in Tarnfield's account.

## Part C (optional): the address paintlark.tarnfieldstudio.com (5 minutes)
A tidy address on our own domain looks better when we send it to people who answer the ads.

1. In **Workers & Pages**, click **paintlark-sample**.
2. Click the **Custom domains** tab.
3. Click **Set up a custom domain**.
4. Type: **paintlark.tarnfieldstudio.com** and click **Continue**.
5. Cloudflare shows the setting it will add (a **CNAME**). Click **Activate domain**.
6. Wait a few minutes. The status changes from **Initializing** to **Active**.
7. Open **https://paintlark.tarnfieldstudio.com** on your phone and do the checks in Part B again.

If Cloudflare says the domain isn't in this account, tarnfieldstudio.com lives in a different Cloudflare login. Log in to that one and do Part A there instead.

## Part D: tell Josh the address
Send Josh the final address. He'll use it in the WhatsApp auto-reply ("here's a sample we made") and the handover notes.

## Undo
Nothing to undo on the main site. To remove Paintlark completely: **Workers & Pages**, click **paintlark-sample**, **Settings**, scroll down, **Delete project**. If you added Part C, delete the custom domain first (Custom domains tab, the three dots, **Remove domain**).

## Good to know
- **The share picture.** When someone pastes the link into WhatsApp, the preview picture comes from Josh's preview address. If Josh's preview is ever removed, ask Josh for a new zip made for your address.
- **The footer** shows the date the zip was built ("Version: ..."). That's how you can tell versions apart.
