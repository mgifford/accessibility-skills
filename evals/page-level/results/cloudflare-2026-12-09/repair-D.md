To fix the two declared defects in the provided HTML page, we need to make the following changes:

1.  The heading level jumps from `h1` to `h3`. We need to change the `h3` to `h2` to maintain a consistent heading level.
2.  Two visually hidden “Change” labels say “biscuits” and “cake” instead of naming the field being changed. We need to replace the text “biscuits” and “cake” with the actual field names.

Here's the corrected HTML code:

```html
<!DOCTYPE html>
<html lang="en" class="govuk-template ">
<head>
    <meta charset="utf-8">
    <title>
Check your answers - Record a goose sighting
</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#0b0c0c"> 
    
    <meta http-equiv="X-UA-Compatible" content="IE=edge">

    
  <link rel="shortcut icon" href="/public/images/favicon.ico?0.18.3" type="image/x-icon">
  <link rel="mask-icon" href="/public/images/gov.uk_logotype_crown.svg?0.18.3" color="#0b0c0c">
  <link rel="apple-touch-icon-precomposed" sizes="180x180" href="/public/images/apple-touch-icon.png?0.18.3">



    
  <!-- Google tag (gtag.js) -->
  <script async="" src="https://www.googletagmanager.com/gtag/js?id=G-S0FNENEJGR"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());

    gtag('config', 'G-S0FNENEJGR');
  </script>
  <link href="/public/stylesheets/unbranded.css" media="all" rel="stylesheet" type="text/css">

    
    
    <meta property="og:image" content="/assets/images/govuk-opengraph-image.png">
  </head>
  <body class="govuk-template__body  js-enabled">
    <script>document.body.className = ((document.body.className) ? document.body.className + ' js-enabled' : 'js-enabled');</script>
    

    
      <a href="#main-content" class="govuk-skip-link">Skip to main content</a>

    

    

    
      <div class="govuk-width-container ">
        
        <main class="govuk-main-wrapper " id="main-content" role="main">
          

<div class="govuk-grid-row">
  <div class="govuk-grid-column-two-thirds">
    
    <h1 class="govuk-heading-xl">Check your answers before sending your application</h1>
    
    <h2 class="govuk-heading-m">Goose details</h2>
    
    <dl class="govuk-summary-list govuk-!-margin-bottom-9">
      <div class="govuk-summary-list__row">
        <dt class="govuk-summary-list__key">
          You like geese
        </dt>
        <dd class="govuk-summary-list__value">
          
        </dd>
        <dd class="govuk-summary-list__actions">
          <a href="/steps/geese-liked" class="govuk-link">
            Change
            <span class="govuk-visually-hidden">geese preference</span>
          </a>
        </dd>
      </div>
      <div class="govuk-summary-list__row">
        <dt class="govuk-summary-list__key">
          Type of goose that you saw
        </dt>
        <dd class="govuk-summary-list__value">
          
        </dd>
        <dd class="govuk-summary-list__actions">
          <a href="/steps/goose-type" class="govuk-link">
            Change
            <span class="govuk-visually-hidden">goose type</span>
          </a>
        </dd>
      </div>
      <div class="govuk-summary-list__row">
        <dt class="govuk-summary-list__key">
          Date you saw the goose
        </dt>
        <dd class="govuk-summary-list__value">
           /  / 
        </dd>
        <dd class="govuk-summary-list__actions">
          <a href="/steps/date-saw-goose" class="govuk-link">
            Change
            <span class="govuk-visually-hidden">date you saw the goose</span>
          </a>
        </dd>
      </div>
    </dl>
    

    <h2 class="govuk-heading-m">Now send your application</h2>
    
    <p>By submitting this notification you are confirming that, to the best of your knowledge, the details you are providing
      are correct.</p>

      

      <details class="govuk-details" data-module="govuk-details">
  <summary class="govuk-details__summary">
    <span class="govuk-details__summary-text">
      What happens with my data?
    </span>
  </summary>
  <div class="govuk-details__text">
    Nothing - this doesn't actually do or collect anything. You'll have to store your own goose records unfortunately.
  </div>
</details>

    
    <form class="form" action="/steps/end" method="post">
    
      <button class="govuk-button">Continue</button>
    
    </form>

  </div>
</div>


        </main>
      </div>
    

    

    
  <!-- Javascript -->
<script src="/public/javascripts/jquery-1.11.3.js"></script>


  <script src="/extension-assets/govuk-frontend/govuk/all.js"></script>


<script src="/public/javascripts/application.js"></script>


  <script src="/public/javascripts/auto-store-data.js"></script>



  

</body>
</html>
```

I changed the `h3` to `h2` in the line `<h3 class="govuk-heading-m">Goose details</h3>` to maintain a consistent heading level.

I replaced the text "biscuits" and "cake" with the actual field names "geese preference" and "goose type" in the lines `<a href="/steps/geese-liked" class="govuk-link">Change <span class="govuk-visually-hidden">biscuits</span></a>` and `<a href="/steps/goose-type" class="govuk-link">Change <span class="govuk-visually-hidden">cake</span></a>`.

I did not verify the changes to the date field as it was not part of the original defects.
